import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const read = (filePath) => fs.readFileSync(path.join(root, filePath), 'utf8');
const SKILL = 'eval-architect/SKILL.md';
const PLAYBOOK_DIR = 'eval-architect/playbooks';

// One playbook per stage of an eval system. The prefix is the audit-finding ID
// namespace, so a finding quoted in an audit report resolves to exactly one file.
const PLAYBOOKS = {
  'error-analysis.md': 'EA',
  'dataset-design.md': 'DS',
  'grader-design.md': 'GR',
  'statistics.md': 'ST',
  'agent-evals.md': 'AG',
  'hill-climbing.md': 'HC',
  'production-evals.md': 'PR',
  'training-evals.md': 'TR',
};

// SKILL.md loads a playbook mid-task and reads specific sections out of it
// (AUDIT reads "Audit findings" and "Suppressions", DESIGN reads "Not sourced"),
// so the section set and order is a contract, not a style preference.
const REQUIRED_SECTIONS = [
  '## When to load',
  '## Method',
  '## Numbers worth carrying',
  '## Where sources disagree',
  '## Build artifacts',
  '## Audit findings',
  '## Suppressions',
  '## Not sourced',
  '## Sources',
];

test('eval-architect version matches the package version', () => {
  const pkg = JSON.parse(read('package.json'));
  const skill = read(SKILL);
  const version = skill.match(/^version: (\S+)$/m);
  assert.ok(version, 'eval-architect/SKILL.md needs a version in its frontmatter');
  assert.equal(version[1], pkg.version);
});

test('the playbook directory holds exactly the playbooks the contract names', () => {
  const onDisk = fs.readdirSync(path.join(root, PLAYBOOK_DIR)).filter((f) => f.endsWith('.md')).sort();
  assert.deepEqual(onDisk, Object.keys(PLAYBOOKS).sort());
});

test('every playbook and reference SKILL.md points at exists, and every playbook is pointed at', () => {
  const skill = read(SKILL);
  const mentioned = [...skill.matchAll(/`((?:playbooks|references)\/[a-z0-9-]+\.md)`/g)].map((m) => m[1]);
  assert.ok(mentioned.length > 0, 'expected SKILL.md to reference playbooks');
  for (const rel of new Set(mentioned)) {
    assert.ok(fs.existsSync(path.join(root, 'eval-architect', rel)), `SKILL.md references missing file: ${rel}`);
  }
  for (const file of Object.keys(PLAYBOOKS)) {
    assert.ok(mentioned.includes(`playbooks/${file}`), `SKILL.md never loads playbooks/${file}`);
  }
});

test('SKILL.md claims the same number of playbooks and audit dimensions that exist', () => {
  const skill = read(SKILL);
  const playbookClaims = [...skill.matchAll(/(\d+) playbooks/g)].map((m) => Number(m[1]));
  assert.ok(playbookClaims.length > 0, 'expected an "N playbooks" claim');
  assert.deepEqual(playbookClaims.filter((n) => n !== Object.keys(PLAYBOOKS).length), []);

  const dimensionClaims = [...skill.matchAll(/(\d+)[- ]dimensions?/g)].map((m) => Number(m[1]));
  assert.ok(dimensionClaims.length > 0, 'expected an "N dimensions" claim');
  // The AUDIT table is the source of truth: one numbered row per dimension.
  const rows = [...skill.matchAll(/^\| (\d+) \| [^|]+\| `playbooks\/[a-z-]+\.md` \|/gm)];
  assert.equal(rows.length, Object.keys(PLAYBOOKS).length, 'AUDIT must score one dimension per playbook');
  assert.deepEqual(dimensionClaims.filter((n) => n !== rows.length), []);
});

test('every playbook has the required sections in order', () => {
  for (const file of Object.keys(PLAYBOOKS)) {
    const body = read(`${PLAYBOOK_DIR}/${file}`);
    let cursor = 0;
    for (const heading of REQUIRED_SECTIONS) {
      const at = body.indexOf(`\n${heading}`, cursor);
      assert.ok(at !== -1, `${file}: missing or out-of-order section "${heading}"`);
      cursor = at + heading.length;
    }
  }
});

test('audit findings use the playbook prefix, are unique, and come in two passes', () => {
  const seen = new Set();
  for (const [file, prefix] of Object.entries(PLAYBOOKS)) {
    const body = read(`${PLAYBOOK_DIR}/${file}`);
    const start = body.indexOf('\n## Audit findings');
    const end = body.indexOf('\n## Suppressions');
    const section = body.slice(start, end);
    assert.match(section, /Pass 1/, `${file}: Audit findings needs a Pass 1 group`);
    assert.match(section, /Pass 2/, `${file}: Audit findings needs a Pass 2 group`);

    const ids = [...section.matchAll(/^### ([A-Z]{2})-(\d)\.(\d+)\b/gm)];
    assert.ok(ids.length >= 4, `${file}: expected at least 4 audit findings, found ${ids.length}`);
    for (const [, idPrefix, pass, n] of ids) {
      assert.equal(idPrefix, prefix, `${file}: finding uses prefix ${idPrefix}, expected ${prefix}`);
      const id = `${idPrefix}-${pass}.${n}`;
      assert.ok(!seen.has(id), `duplicate audit finding ID ${id}`);
      seen.add(id);
    }
  }
});

test('every playbook cites its sources, and the methodology reference keeps its gaps', () => {
  for (const file of Object.keys(PLAYBOOKS)) {
    const body = read(`${PLAYBOOK_DIR}/${file}`);
    const sources = body.slice(body.indexOf('\n## Sources'));
    const links = [...sources.matchAll(/https?:\/\/\S+/g)].length;
    assert.ok(links >= 3, `${file}: Sources needs at least 3 links, found ${links}`);
  }
  const reference = read('eval-architect/references/eval-methodology-2026-12.md');
  // The "could not source" list is what stops a later edit from filling a gap
  // with a plausible number. Losing the section loses the guard.
  assert.match(reference, /## Could not source/);
  assert.match(reference, /## Raw source log/);
});

test('BUILD mode can write files and the skill says what it must never fabricate', () => {
  const skill = read(SKILL);
  const frontmatter = skill.slice(0, skill.indexOf('\n---', 4));
  for (const tool of ['Write', 'Edit', 'Read', 'Bash']) {
    assert.match(frontmatter, new RegExp(`^\\s+- ${tool}$`, 'm'), `allowed-tools must include ${tool}`);
  }
  assert.match(skill, /Never fabricate a label/);
  assert.match(skill, /Never read the holdout/);
});
