const passwordInput = document.getElementById("password-input");
const toggleBtn = document.getElementById("toggle-visibility");
const meterBar = document.getElementById("meter-bar");
const strengthLabel = document.getElementById("strength-label");
const crackTimeLabel = document.getElementById("crack-time");
const generateBtn = document.getElementById("generate-btn");
const copyBtn = document.getElementById("copy-btn");

const requirements = {
  length: { el: document.getElementById("req-length"), test: (pw) => pw.length >= 12 },
  upper: { el: document.getElementById("req-upper"), test: (pw) => /[A-Z]/.test(pw) },
  lower: { el: document.getElementById("req-lower"), test: (pw) => /[a-z]/.test(pw) },
  number: { el: document.getElementById("req-number"), test: (pw) => /[0-9]/.test(pw) },
  symbol: { el: document.getElementById("req-symbol"), test: (pw) => /[^A-Za-z0-9]/.test(pw) },
};

function calculateEntropy(password) {
  if (!password) return 0;
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(password)) poolSize += 32;
  return password.length * Math.log2(poolSize || 1);
}

function formatCrackTime(entropy) {
  if (entropy === 0) return "—";
  // Assumes an offline brute-force rate of 10 billion guesses/sec
  const guesses = Math.pow(2, entropy);
  const seconds = guesses / 1e10;

  if (seconds < 1) return "Instant";
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years < 1e6) return `${Math.round(years).toLocaleString()} years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)}M years`;
  return "Centuries+";
}

function evaluatePassword(password) {
  Object.values(requirements).forEach((req) => {
    req.el.classList.toggle("met", req.test(password));
  });

  if (!password) {
    meterBar.style.width = "0%";
    strengthLabel.innerHTML = `Strength: <strong>Empty</strong>`;
    crackTimeLabel.innerHTML = `Est. crack time: <strong>—</strong>`;
    return;
  }

  const entropy = calculateEntropy(password);
  crackTimeLabel.innerHTML = `Est. crack time: <strong>${formatCrackTime(entropy)}</strong>`;

  let label = "Weak";
  let color = "var(--weak)";
  let width = "25%";

  if (entropy >= 80) {
    label = "Very Strong";
    color = "var(--strong)";
    width = "100%";
  } else if (entropy >= 60) {
    label = "Strong";
    color = "var(--good)";
    width = "75%";
  } else if (entropy >= 40) {
    label = "Fair";
    color = "var(--fair)";
    width = "50%";
  }

  meterBar.style.width = width;
  meterBar.style.backgroundColor = color;
  strengthLabel.innerHTML = `Strength: <strong>${label}</strong>`;
}

passwordInput.addEventListener("input", (e) => evaluatePassword(e.target.value));

toggleBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  toggleBtn.textContent = isHidden ? "Hide" : "Show";
});

generateBtn.addEventListener("click", () => {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+";
  const array = new Uint32Array(16);
  crypto.getRandomValues(array);
  const generated = Array.from(array, (x) => chars[x % chars.length]).join("");

  passwordInput.value = generated;
  passwordInput.type = "text";
  toggleBtn.textContent = "Hide";
  evaluatePassword(generated);
});

copyBtn.addEventListener("click", async () => {
  if (!passwordInput.value) return;
  await navigator.clipboard.writeText(passwordInput.value);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});