const stageData = {
  discover: {
    endpoint: "products.search",
    request: `{
  "currency_pair": "USD/EUR",
  "entity_type": "verified_business",
  "tenor_days": 90
}`,
    status: "1 PRODUCT",
    title: "This channel may present the FX Forward.",
    body: "The channel receives approved product metadata, its audience rules and the actions assigned to this channel. Restricted products remain hidden.",
    chips: ["Product visible", "Terms current", "Quote request allowed"]
  },
  qualify: {
    endpoint: "products.qualify",
    request: `{
  "product_id": "FX-001",
  "entity_id": "ENT-2048",
  "jurisdiction": "provider_allow_list"
}`,
    status: "ELIGIBLE",
    title: "The entity passes the provider's current rules.",
    body: "Entity type, jurisdiction and product-specific constraints are checked against the approved definition.",
    chips: ["Entity verified", "Jurisdiction allowed", "Within tenor limit"]
  },
  quote: {
    endpoint: "quotes.prepare",
    request: `{
  "product_id": "FX-001",
  "notional_usd": 250000,
  "settlement_date": "T+90"
}`,
    status: "READY",
    title: "The request is ready for a current provider quote.",
    body: "The Product MCP prepares the request with the constraints that apply. Pricing and execution remain with the connected provider.",
    chips: ["Notional in range", "Quote scope granted", "Provider route selected"]
  },
  transact: {
    endpoint: "actions.authorize",
    request: `{
  "quote_id": "Q-90817",
  "action": "accept_quote",
  "approver": "required_above_cap"
}`,
    status: "APPROVAL REQUIRED",
    title: "The action pauses for the provider's named approver.",
    body: "The request has passed automated checks. Because it exceeds the configured cap, execution waits for the required approval.",
    chips: ["Checks passed", "Approval pending", "Evidence prepared"]
  }
};

const productSpecs = {
  fx: {
    id: "FX-001",
    name: "USD / EUR FX Forward",
    status: "QUOTE ENABLED",
    terms: "Currencies, tenor range, settlement convention and provider quote route.",
    audience: "Verified businesses in provider-approved jurisdictions.",
    channels: "Discover, qualify and prepare_quote. No channel can set price or execute directly.",
    evidence: "Product version, eligibility result, quote request and provider response."
  },
  fund: {
    id: "CF-014",
    name: "Cash Fund",
    status: "QUALIFY ENABLED",
    terms: "Approved fund material, dealing calendar, subscription rules and provider route.",
    audience: "Entities that pass the provider's investor and jurisdiction checks.",
    channels: "Discover and qualify. Subscription preparation remains unavailable until provider approval.",
    evidence: "Material version, audience decision, unresolved requirements and provider handoff."
  },
  structured: {
    id: "SP-009",
    name: "Structured Product",
    status: "POLICY REVIEW",
    terms: "Payoff terms, observation dates, issuer material and required disclosures.",
    audience: "Hidden from distribution until the provider approves audience and suitability rules.",
    channels: "No live channel permissions. Ingest and normalization are available to the product owner.",
    evidence: "Source index, rule mapping, open questions and provider sign-off record."
  }
};

const stageButtons = [...document.querySelectorAll(".stage")];
const endpoint = document.getElementById("stageEndpoint");
const request = document.getElementById("stageRequest");
const policyStatus = document.getElementById("policyStatus");
const title = document.getElementById("stageTitle");
const body = document.getElementById("stageBody");
const chips = document.getElementById("stageChips");

function setStage(key) {
  const data = stageData[key];
  stageButtons.forEach((button) => {
    const selected = button.dataset.stage === key;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  endpoint.textContent = data.endpoint;
  request.textContent = data.request;
  policyStatus.textContent = data.status;
  title.textContent = data.title;
  body.textContent = data.body;
  chips.replaceChildren(...data.chips.map((label) => {
    const chip = document.createElement("span");
    chip.textContent = label;
    return chip;
  }));
}

stageButtons.forEach((button) => button.addEventListener("click", () => setStage(button.dataset.stage)));

const specFields = {
  id: document.getElementById("specId"),
  name: document.getElementById("specName"),
  status: document.getElementById("specStatus"),
  terms: document.getElementById("specTerms"),
  audience: document.getElementById("specAudience"),
  channels: document.getElementById("specChannels"),
  evidence: document.getElementById("specEvidence")
};

document.querySelectorAll("[data-load-spec]").forEach((button) => {
  button.addEventListener("click", () => {
    const spec = productSpecs[button.dataset.loadSpec];
    Object.entries(specFields).forEach(([key, element]) => { element.textContent = spec[key]; });
    document.getElementById("distributionSpec").scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

const traceRows = [...document.querySelectorAll(".trace-row")];
const heroOutput = document.getElementById("heroOutput");
const traceOutputs = [
  "Reading approved product rules...",
  "Entity and jurisdiction are in scope.",
  "Notional is within the automated quote limit.",
  "Next action: request current provider quote."
];
let traceIndex = 0;

function advanceTrace() {
  traceRows.forEach((row, index) => {
    row.classList.toggle("done", index < traceIndex);
    row.classList.toggle("active", index === traceIndex);
    row.querySelector("b").textContent = index < traceIndex ? "PASS" : index === traceIndex ? "RUN" : "WAIT";
  });
  heroOutput.textContent = traceOutputs[traceIndex];
  traceIndex = (traceIndex + 1) % traceRows.length;
}

advanceTrace();
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.setInterval(advanceTrace, 1800);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
