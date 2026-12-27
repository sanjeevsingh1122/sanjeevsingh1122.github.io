// Each tool returns the text of its current download, or null for an incomplete draft.
function connectTool(id, filename, render) {
  const tool = document.getElementById(id);
  const save = tool.querySelector(".save");
  const fields = Array.from(tool.querySelectorAll("input, select, textarea"));
  const update = () => {
    const values = Object.fromEntries(fields.map(field => [
      field.id, field.type === "number" ? field.valueAsNumber : field.value.trim()
    ]));
    const invalid = fields.find(field => !field.validity.valid || !field.value.trim());
    const text = render(tool, values, invalid);
    save.disabled = !text;
    save.onclick = text ? () => download(filename, text) : null;
  };
  tool.addEventListener("input", update);
  update();
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function needsCheck(tool, { standard, ability, access, support }) {
  const steps = [];
  let title, reason;
  if (standard !== "yes") {
    title = "Agree on the standard first";
    reason = "You need a shared definition of success before you can judge a skill gap.";
    steps.push("Ask a manager and a practitioner to score the same sample. Agree on two signs of good work.");
  } else if (access === "no") {
    title = "Remove the work barrier";
    reason = "Even a skilled person will struggle without enough time, tools or access.";
  } else if (ability === "unknown" || access === "unknown") {
    title = "Observe the task first";
    reason = "Separate what people know from what the working environment allows them to do.";
  } else if (ability === "no") {
    title = "Pilot targeted practice";
    reason = "People have the resources but miss key steps. Test a short practice activity before building a course.";
  } else {
    title = "Look beyond training";
    reason = "People can already do the task. Check why performance differs between a trial and everyday work.";
  }

  if (access === "no") steps.push("Name the missing resource, assign an owner to restore it and repeat the task once it’s available.");
  if (access === "unknown") steps.push("Shadow one attempt. Note waiting time, permissions and any workarounds.");
  if (ability === "unknown" || standard !== "yes") {
    steps.push("With the standard and tools in place, watch one uncoached attempt. Record the first step that breaks down.");
  } else if (ability === "no") {
    steps.push("Model the missed step, coach one attempt, then give a different case without hints.");
  } else {
    steps.push("Compare a successful trial with a missed opportunity at work. Ask what made the easier choice attractive.");
  }
  if (support === "no") steps.push("Ask the manager to change one conflicting incentive and recognize the desired behavior at the next review.");
  if (support === "unknown") steps.push("Ask the manager what they check, how often and what happens when the team meets the standard.");
  steps.push("Compare the next five work samples with five earlier ones using the same criteria. Review the differences with the team.");

  tool.querySelector(".headline").textContent = title;
  tool.querySelector(".rationale").textContent = reason;
  tool.querySelector("ol").replaceChildren(...steps.map(step => element("li", step)));
  const answers = Array.from(tool.querySelectorAll("select"), select =>
    `${select.parentElement.firstChild.textContent.trim()} ${select.selectedOptions[0].text}`);
  return [title, reason, "Task: ______   Owner: ______   Review date: ______", ...answers,
    ...steps.map((step, i) => `${i + 1}. ${step}`), "Evidence and decision: ______"].join("\n\n");
}

const examples = {
  service: ["New support agents", "classify ten incoming tickets", "using the priority guide", "at least 9 of 10 correct, with no missed urgent cases"],
  manager: ["Team leads", "deliver feedback in a role-play", "given a fictional performance issue", "name the behavior, describe its impact and agree on one next action"],
  data: ["Project coordinators", "identify the largest budget variance", "using a sample expense report", "select the correct category and amount within three minutes"],
  custom: ["", "", "", ""]
};

function loadExample() {
  const example = examples[document.getElementById("example").value];
  document.querySelectorAll("#objective input, #objective textarea").forEach((input, index) => { input.value = example[index]; });
}
document.getElementById("example").addEventListener("input", loadExample);
loadExample();

function objective(tool, fields, invalid) {
  const { audience, action, condition, criterion } = Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, value.replace(/\.+$/, "")])
  );
  const sentence = `${audience} will ${action} ${condition}.`;
  const standard = `Success: ${criterion}.`;
  const vague = /^(understand|know|learn|appreciate|be aware of|be familiar with)\b/i.test(action);
  const tip = vague ? "Try an observable action such as explain, classify, demonstrate or compare." : "";
  const checks = [
    `Provide a fresh task under these conditions: ${condition}.`,
    `Observe without hints: can the learner ${action}?`,
    `Record evidence against the standard: ${criterion}.`
  ];
  tool.querySelector(".headline").textContent = invalid ? "Complete all four fields to see your objective." : sentence;
  tool.querySelector(".hint").textContent = invalid ? "" : `${standard} ${tip}`;
  tool.querySelector("ul").replaceChildren(...(invalid ? [] : checks.map(check => element("li", check))));
  if (invalid) return null;
  return ["Learning objective", sentence, standard, tip, "Assessment checklist",
    ...checks.map(check => `[ ] ${check}`), "Evidence: ______", "Next attempt: ______"].filter(Boolean).join("\n\n");
}

const activities = {
  skill: [
    ["Demonstrate", "Model one attempt. Pause at the hardest choice and explain it."],
    ["Rehearse", "Try the task in pairs. One person observes a specific step, then swap."],
    ["Try independently", "Give a fresh case without hints. Compare the work with the success criteria."]
  ],
  concept: [
    ["Explain", "Show an example and a near miss. Highlight the difference."],
    ["Sort examples", "Classify three new examples and defend the decisions in pairs."],
    ["Teach back", "Ask each person to explain the concept in their own words and correct one misconception."]
  ],
  decision: [
    ["Frame the problem", "Separate observations from assumptions and agree on one constraint."],
    ["Generate options", "Write ideas independently. Compare options in pairs for impact and effort."],
    ["Choose an experiment", "Select one reversible change. Name an owner, measure and review date."]
  ]
};

function clock(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  return [hours, minutes % 60].map(value => String(value).padStart(2, "0")).join(":")
    + (minutes >= 1440 ? " (+1 day)" : "");
}

function workshop(tool, { topic, start, duration, goal, setting }, invalid) {
  const schedule = tool.querySelector(".schedule");
  const heading = tool.querySelector(".headline");
  schedule.replaceChildren();
  if (invalid) {
    heading.textContent = "Enter a topic, start time and 15–240 whole minutes.";
    return null;
  }
  const [hour, minute] = start.split(":").map(Number);
  let cursor = hour * 60 + minute;
  const breaks = Math.floor(duration / 90);
  const working = duration - breaks * 10;
  const [demo, practice, review] = activities[goal];
  const setup = setting === "room"
    ? "Prepare printed examples and a board. Seat people in pairs."
    : "Share an accessible document and prepare breakout pairs. Offer a chat alternative.";
  const blocks = [
    ["Open", "Ask what would make this session useful. Agree on the outcome."],
    demo, practice, review,
    ["Close", "Ask each person to name one next action and when they will try it."]
  ];
  // Round cumulative boundaries so odd durations never lose a minute.
  const boundaries = [0, 0.1, 0.3, 0.65, 0.9, 1].map(fraction => Math.round(working * fraction));
  const title = `${topic} · ${duration} min`;
  heading.textContent = title;
  const guide = [title, setup];
  function addBlock(label, instructions, length) {
    const range = `${clock(cursor)}–${clock(cursor + length)}`;
    const row = element("p", "");
    row.append(element("strong", range), ` ${label} · ${length} min`);
    schedule.append(row);
    guide.push(`${range} · ${label} (${length} min)\n${instructions}`);
    cursor += length;
  }
  blocks.forEach(([label, instructions], index) => {
    if ((index === 2 && breaks === 2) || (index === 3 && breaks >= 1)) {
      addBlock("Break", "Display the return time and pause the activity.", 10);
    }
    addBlock(label, instructions, boundaries[index + 1] - boundaries[index]);
  });
  schedule.append(element("p", setup));
  return guide.join("\n\n");
}

function estimate(tool, { currency, cost, learners, hourly, months, share, hours }, invalid) {
  const total = tool.querySelector(".change strong");
  const rows = tool.querySelector("dl");
  rows.replaceChildren();
  if (invalid) {
    total.textContent = "—";
    rows.append(element("dt", `${invalid.parentElement.firstChild.textContent.trim()}: ${invalid.validationMessage}`));
    return null;
  }
  const money = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en", {
    style: "currency", currency, maximumFractionDigits: 2
  });
  const gross = learners * hours * months * hourly;
  const benefit = gross * share / 100;
  const net = benefit - cost;
  const roi = `${display(net / cost * 100)}%`;
  const breakeven = benefit > 0 ? cost * months / benefit : Infinity;
  const breakdown = [
    ["Value of time saved", money.format(gross)],
    [`Attributed benefit (${share}%)`, money.format(benefit)],
    ["Program cost", money.format(cost)],
    ["Net benefit", money.format(net)],
    ["Break-even", breakeven > months ? "Not within period" : `${display(breakeven)} months`]
  ];
  total.textContent = roi;
  for (const [label, amount] of breakdown) rows.append(element("dt", label), element("dd", amount));
  return [
    `Estimated training ROI over ${months} months: ${roi} (${currency})`,
    `${learners} learners × ${hours} hours saved per month × ${months} months × ${money.format(hourly)} per hour`,
    ...breakdown.map(row => row.join(": ")),
    "Break-even assumes uniform monthly benefits and an upfront cost.",
    tool.querySelector(".result .note").textContent,
    "Evidence supporting the training share: ______"
  ].join("\n\n");
}

connectTool("needs", "training-action-plan.txt", needsCheck);
connectTool("objective", "learning-objective.txt", objective);
connectTool("agenda", "workshop-guide.txt", workshop);
connectTool("roi", "training-roi.txt", estimate);
