const switches = document.querySelectorAll(".switcher button");
function showTool(id) {
  for (const button of switches) {
    const target = button.getAttribute("aria-controls");
    button.setAttribute("aria-pressed", target === id);
    document.getElementById(target).hidden = target !== id;
  }
}

for (const button of switches) {
  button.addEventListener("click", () => {
    const id = button.getAttribute("aria-controls");
    showTool(id);
    history.replaceState(null, "", `#${id}`);
  });
}
function followLink() {
  const id = location.hash.slice(1);
  if (Array.from(switches).some(button => button.getAttribute("aria-controls") === id)) showTool(id);
}
window.addEventListener("hashchange", followLink);
followLink();

function download(filename, content) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const counts = [...document.querySelectorAll(".counts input")];
const summary = document.querySelector("#adoption .save");
const bars = document.querySelectorAll(".bar");
const formatNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function display(value) {
  if (value !== 0 && Math.abs(value) < 0.01) return value.toPrecision(2);
  return formatNumber.format(value);
}

function updateAdoption() {
  const values = counts.map(input => input.valueAsNumber);
  const [before, firstTotal, after, lastTotal] = values;
  let error = "";
  if (counts.some(input => !input.validity.valid) || !values.every(Number.isSafeInteger)) {
    error = "Enter whole counts. Active users can be zero; eligible users must be at least one.";
  } else if (before > firstTotal || after > lastTotal) {
    error = "Active users cannot exceed eligible users in either period.";
  }
  document.querySelector("#error").textContent = error;
  summary.disabled = Boolean(error);
  const rates = error ? [] : [before / firstTotal, after / lastTotal];
  bars.forEach((bar, index) => {
    const percent = rates[index] * 100;
    bar.querySelector("b").textContent = error ? "—" : `${display(percent)}%`;
    bar.style.setProperty("--rate", error ? "0%" : `${percent}%`);
  });

  const difference = document.querySelector("#difference");
  const relative = document.querySelector("#relative");
  if (error) {
    difference.textContent = "—";
    relative.textContent = "";
    return;
  }

  const change = (rates[1] - rates[0]) * 100;
  difference.textContent = (change > 0 ? "+" : "") + display(change);
  relative.textContent = before === 0
    ? "Relative change is undefined from a zero baseline."
    : `Relative change: ${display(change / rates[0])}% from baseline.`;
  summary.onclick = () => download("adoption-summary.txt", [
    "AI adoption review",
    `Baseline: ${before} of ${firstTotal} eligible users (${display(rates[0] * 100)}%)`,
    `Follow-up: ${after} of ${lastTotal} eligible users (${display(rates[1] * 100)}%)`,
    `Change: ${difference.textContent} percentage points`,
    relative.textContent,
    "",
    "Before sharing, add the dates, active-use definition and any changes in eligibility.",
    "Usage alone does not establish quality, productivity or the effect of training."
  ].join("\n"));
}

counts.forEach(input => input.addEventListener("input", updateAdoption));
document.querySelector("#reset").addEventListener("click", () => {
  counts.forEach(input => { input.value = input.defaultValue; });
  updateAdoption();
});
updateAdoption();

const scenarios = {
  release: {
    source: "CSV export is now available on desktop for editors. Mobile support is still in testing.",
    task: "Draft a two-sentence release note for users. State who can use the feature and where.",
    check: "Does the note name editors and desktop, without promising a mobile release date?"
  },
  test: {
    source: "A display name must contain 3 to 20 characters, inclusive. Use ASCII letters for this exercise.",
    task: "Generate boundary tests. Give each input length, a sample name and the expected result.",
    check: "Count the letters. Do lengths 2 and 21 fail, and 3 and 20 pass?"
  },
  handoff: {
    source: "Search was slow at noon. A restart helped. Jo will check latency at 14:00. The cause is unknown.",
    task: "Draft a handoff that separates observations, unknowns and the next action.",
    check: "Does it preserve Jo’s check time and avoid claiming the restart fixed the underlying cause?"
  }
};

function updatePlan() {
  const task = document.querySelector("#task");
  const scenario = scenarios[task.value];
  const format = document.querySelector("#format");
  const guided = format.value === "guided";
  const minutes = Number(document.querySelector("#minutes").value);
  const unit = minutes / 5;
  const title = `${task.selectedOptions[0].text} · ${minutes} min`;
  const steps = [
    [`Set up · ${unit} min`, `${guided ? "Read together and underline the facts" : "List the facts on your own"}: ${scenario.source}`],
    [`Practice · ${unit * 3} min`, `Give an approved AI tool only the fictional facts above. ${scenario.task} ${guided ? "Swap drafts and flag one claim to verify." : "Annotate each claim with its source."}`],
    [`Review · ${unit} min`, `${scenario.check} Correct any errors and explain one edit.`]
  ];
  const plan = document.querySelector("#plan");
  const heading = document.createElement("h3");
  heading.textContent = title;
  plan.replaceChildren(heading);
  for (const [label, instruction] of steps) {
    const paragraph = document.createElement("p");
    const time = document.createElement("strong");
    time.textContent = label;
    paragraph.append(time, document.createElement("br"), instruction);
    plan.append(paragraph);
  }
  document.querySelector("#practice .save").onclick = () => download("practice-brief.txt", [
    title, format.selectedOptions[0].text, ...steps.map(step => step.join("\n")),
    "Follow-up: Repeat with a second fictional example without coaching. Record what still needed correction."
  ].join("\n\n"));
}

document.querySelectorAll("#practice select").forEach(select => select.addEventListener("change", updatePlan));
updatePlan();
