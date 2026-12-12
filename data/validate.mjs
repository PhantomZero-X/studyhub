// Usage: node data/validate.mjs <subject>   (validates data/questions/<subject>.json)
import fs from "node:fs";
const TOPICS = {
  law: ["legal-reasoning","contracts","torts","criminal","constitutional-admin","international"],
  accounting: ["foundations","statements","revenue","assets","leases-instruments","analysis"],
  programming: ["fundamentals","data-structures","algorithms","oop","javascript-typescript","git-tooling"],
  it: ["hardware","operating-systems","linux","security","databases","cloud-virtualization"],
  networking: ["models","ip-subnetting","routing-switching","services","wireless","network-security"],
};
const subj = process.argv[2];
const file = new URL(`./questions/${subj}.json`, import.meta.url);
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const errs = []; const ids = new Set(); const byTopic = {}; const ansDist = [0,0,0,0,0];
if (data.subject !== subj) errs.push("subject field mismatch");
for (const [i,q] of data.questions.entries()) {
  const w = `#${i} ${q.id}`;
  if (!q.id || ids.has(q.id)) errs.push(`${w} missing/duplicate id`); ids.add(q.id);
  if (!TOPICS[subj].includes(q.topic)) errs.push(`${w} bad topic ${q.topic}`);
  if (![1,2,3].includes(q.level)) errs.push(`${w} level must be 1|2|3`);
  if (!q.prompt || !q.explanation) errs.push(`${w} prompt/explanation required`);
  if (q.type === "mcq") {
    if (!Array.isArray(q.choices) || q.choices.length < 3 || q.choices.length > 5) errs.push(`${w} choices 3-5`);
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) errs.push(`${w} answer index`);
    else { ansDist[q.answer]++; if (new Set(q.choices).size !== q.choices.length) errs.push(`${w} dup choices`); }
  } else if (q.type === "reveal") {
    if (typeof q.answer !== "string" || !q.answer) errs.push(`${w} reveal answer must be string`);
  } else errs.push(`${w} type must be mcq|reveal`);
  byTopic[q.topic] = (byTopic[q.topic]||0)+1;
}
console.log(JSON.stringify({ total: data.questions.length, byTopic, mcqAnswerIndexDistribution: ansDist, errors: errs }, null, 1));
process.exit(errs.length ? 1 : 0);
