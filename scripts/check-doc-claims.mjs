import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCUMENT_EXTENSIONS = new Set(['.md', '.mdx']);

const CLAIMS = [
  {
    pattern: /graph-of-thought/i,
    message: 'Graph-of-Thought is not a current Guardian claim',
  },
  {
    pattern: /\bgot\b/i,
    message: 'GoT is not a current Guardian claim',
  },
  {
    pattern: /llm-powered/i,
    message: 'LLM-powered is not a current Guardian claim',
    canBeNegated: true,
  },
  {
    pattern: /\bsemantic checks?\b/i,
    message: 'Semantic checks are not a current Guardian claim',
  },
  {
    pattern: /\borion\s+keys?\b(?:\*\*)?\s*:\s*(?:\*\*)?\s*guardian\s+approval\s+operations?\b/i,
    message: 'ORION credentials must not be branded as Guardian approval operations',
  },
  {
    matches: hasUnsupportedPersistenceClaim,
    message: 'Guardian verdicts are not persisted or finalized on NavaChain',
  },
  {
    pattern: /\bimmutable\b.*\b(?:verdict|audit)\s+records?\b|\b(?:verdict|audit)\s+records?\b.*\bimmutable\b/i,
    message: 'Verdict and audit records are not currently immutable',
  },
  {
    matches: hasUnsupportedImmutableClaim,
    message: 'Current Guardian records are not an immutable audit trail or ledger',
  },
  {
    matches: hasUnsupportedNavaChainExecutionClaim,
    message: 'NavaChain does not trigger execution for the current Guardian flow',
  },
  {
    matches: hasUnsupportedApprovalExecutionClaim,
    message: 'Guardian approval does not automatically execute a transaction',
  },
  {
    matches: hasUnsupportedGuardianEscrowExecutionClaim,
    message: 'Current Guardian flow does not execute through an escrow contract',
  },
];

function normalizedPath(file) {
  return file.replaceAll('\\', '/');
}

function isGatewayPath(file) {
  return normalizedPath(file).split('/').some((part) => /^(?:\d+-)?gateway$/i.test(part));
}

function isGuardianPath(file) {
  return normalizedPath(file).split('/').some((part) => /^(?:\d+-)?guardian$/i.test(part));
}

function isNavaClawPath(file) {
  return /(?:^|\/)nava-claw\.mdx?$/i.test(normalizedPath(file));
}

function isGatewayOperatorsPath(file) {
  return /(?:^|\/)(?:\d+-)?gateway\/operators(?:\/|$)/i.test(normalizedPath(file));
}

function isGuardianOverview(file) {
  return /(?:^|\/)(?:\d+-)?guardian\/overview\.mdx?$/i.test(normalizedPath(file));
}

function hasExplicitLlmNegation(line) {
  return /\bno\s+(?:an?\s+)?llm\b|\bdoes not use\s+(?:an?\s+)?llm\b|\bnot\s+llm-powered\b/i.test(line);
}

function claimClauses(line) {
  return line.split(/\s+\bbut\b\s+|[.;]/i);
}

function hasUnsupportedPersistenceClaim(line) {
  return claimClauses(line).some((clause) => {
    const hasNavaChain = /\bnavachain\b/i.test(clause);
    const hasResult = /\b(?:verdicts?|decisions?|(?:graph|check)\s+results?)\b/i.test(clause);
    const hasPersistenceVerb = /\b(?:record(?:s|ed|ing)?|finaliz(?:e|es|ed|ing)?|writ(?:e|es|ten|ing)|post(?:s|ed|ing)?|anchor(?:s|ed|ing)?|stor(?:e|es|ed|ing)|persist(?:s|ed|ing)?|publish(?:es|ed|ing)?)\b/i.test(clause);

    return hasNavaChain
      && hasResult
      && hasPersistenceVerb
      && !hasExplicitPersistenceNegation(clause);
  });
}

function hasExplicitPersistenceNegation(clause) {
  const result = '(?:verdicts?|decisions?|(?:graph|check)\\s+results?)';
  const activeVerb = '(?:record|finalize|write|post|anchor|store|persist|publish)';
  const passiveVerb = '(?:recorded|finalized|written|posted|anchored|stored|persisted|published)';

  return new RegExp(`\\bdoes not\\s+(?:currently\\s+)?${activeVerb}\\b[^.;]*\\b${result}\\b[^.;]*\\bnavachain\\b`, 'i').test(clause)
    || new RegExp(`\\bnavachain\\b[^.;]*\\bdoes not\\s+(?:currently\\s+)?${activeVerb}\\b[^.;]*\\b${result}\\b`, 'i').test(clause)
    || new RegExp(`\\bno\\s+(?:guardian\\s+)?${result}\\b[^.;]*\\b(?:is|are)\\s+${passiveVerb}\\b[^.;]*\\bnavachain\\b`, 'i').test(clause)
    || new RegExp(`\\b${result}\\b[^.;]*\\b(?:is|are)\\s+not\\s+${passiveVerb}\\b[^.;]*\\bnavachain\\b`, 'i').test(clause)
    || /\brather\s+than\s+(?:being\s+)?(?:recorded|finalized|written|posted|anchored|stored|persisted|published)\b/i.test(clause);
}

function hasUnsupportedImmutableClaim(line) {
  return claimClauses(line).some((clause) => {
    const isExactAuditHeading = /^\s*(?:[-*]\s+)?(?:\*\*)?immutable audit trail(?:\*\*)?(?:\s*:|\s*$)/i.test(clause);
    const hasImmutableRecord = /\bimmutable\b.*\b(?:audit\s+trail|ledger)\b|\b(?:audit\s+trail|ledger)\b.*\bimmutable\b/i.test(clause);
    const hasGuardianContext = /\b(?:guardian|navachain|verdicts?|decisions?|proposals?|verifications?|outcomes?|records?)\b/i.test(clause);
    const isNegated = /\bnot\s+(?:an?\s+)?immutable\s+(?:audit\s+trail|ledger)\b/i.test(clause);

    return (isExactAuditHeading || (hasImmutableRecord && hasGuardianContext)) && !isNegated;
  });
}

function hasExplicitExecutionNegation(clause) {
  return /\b(?:does?|do|will)\s+not\s+(?:automatically\s+)?(?:trigger(?:s)?\s+)?execut(?:e|ion)\b/i.test(clause)
    || /\b(?:is|are|will)\s+not\s+automatically\s+executed\b/i.test(clause)
    || /\b(?:cannot|can't|never)\b[^.;]*\bexecut(?:e|es|ed|ing|ion)\b/i.test(clause)
    || /\bno\s+automatic\s+execution\b/i.test(clause);
}

function hasUnsupportedNavaChainExecutionClaim(line) {
  return claimClauses(line).some((clause) => {
    const hasNavaChain = /\bnavachain\b/i.test(clause);
    const triggersExecution = /\btrigger(?:s|ed|ing)?\b[^.;]*\bexecut(?:e|es|ed|ing|ion)\b/i.test(clause);
    const directlyExecutes = /\bexecut(?:e|es|ed|ing)\b/i.test(clause)
      && /\b(?:guardian|approved|approval|transactions?|actions?)\b/i.test(clause);

    return hasNavaChain
      && (triggersExecution || directlyExecutes)
      && !hasExplicitExecutionNegation(clause);
  });
}

function hasUnsupportedApprovalExecutionClaim(line) {
  return claimClauses(line).some((clause) => {
    const hasApproval = /\b(?:approved|approval)\b/i.test(clause);
    const hasExternalExecutionSubject = /\bnavachain\b/i.test(clause)
      || (/(?=.*\bguardian\b)(?=.*\bescrow\b).*/i.test(clause));
    const builderOwnsExecution = hasExplicitBuilderExecutionOwnership(clause);
    const prohibitedExecutorOwnsExecution = hasProhibitedExecutionOwnership(clause);
    const automaticExecution = /\bautomatic(?:ally)?\b/i.test(clause)
      && /\bexecut(?:e|es|ed|ing|ion)\b/i.test(clause);

    return hasApproval
      && !hasExternalExecutionSubject
      && (prohibitedExecutorOwnsExecution || (automaticExecution && !builderOwnsExecution))
      && !hasExplicitExecutionNegation(clause);
  });
}

function hasExplicitBuilderExecutionOwnership(clause) {
  const activeBuilder = /\b(?:the\s+)?(?:integrating\s+)?(?:builder|integrator)\s+(?:(?:may|can|will)\s+)?automatically\s+execut(?:e|es)\b/i.test(clause);
  const passiveBuilder = /\b(?:transactions?|actions?)\s+(?:(?:is|are)\s+automatically|(?:may|can|will)\s+(?:be\s+automatically|automatically\s+be))\s+executed\s+by\s+(?:the\s+)?(?:integrating\s+)?(?:builder|integrator)\b/i.test(clause);

  return activeBuilder || passiveBuilder;
}

function hasProhibitedExecutionOwnership(clause) {
  const activeProhibitedExecutor = /\b(?:guardian(?:\s+itself)?|escrow(?:\s+contract)?)\b\s+(?:to\s+)?(?:(?:may|can|will)\s+)?(?:(?:automatically\s+)?execut(?:e|es)|trigger(?:s|ed|ing)?\s+(?:(?:transactions?|actions?)\s+)?execution)\b/i.test(clause);
  const passiveExecution = clause.match(/\b(?:transactions?|actions?|settlement)\s+(?:(?:is|are)\s+automatically|(?:may|can|will)\s+(?:be\s+automatically|automatically\s+be))\s+executed\s+by\s+([^.;]+)/i);
  const passiveProhibitedExecutor = passiveExecution
    ? /^(?:\s*)(?:the\s+)?(?:guardian(?:\s+itself)?|escrow(?:\s+contract)?)\b|\b(?:and|alongside)\s+(?:the\s+)?(?:guardian(?:\s+itself)?|escrow(?:\s+contract)?)\b|\bwith\s+(?:the\s+)?escrow(?:\s+contract)?\b|\bwith\s+(?:the\s+)?guardian(?:\s+itself)?\b(?!\s+(?:approval|verdict)\b)/i.test(passiveExecution[1])
    : false;

  return activeProhibitedExecutor || passiveProhibitedExecutor;
}

function hasUnsupportedGuardianEscrowExecutionClaim(line) {
  return claimClauses(line).some((clause) => (
    /(?=.*\bguardian\b)(?=.*\bescrow(?:\s+contract)?\b)(?=.*\bexecut(?:e|es|ed|ing|ion)\b).*/i.test(clause)
      && !hasExplicitExecutionNegation(clause)
  ));
}

async function collectDocumentFiles(path) {
  const pathStat = await stat(path);

  if (pathStat.isFile()) {
    return DOCUMENT_EXTENSIONS.has(extname(path).toLowerCase()) ? [path] : [];
  }

  const entries = await readdir(path, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = `${path}/${entry.name}`;
    if (entry.isDirectory()) return collectDocumentFiles(entryPath);
    return DOCUMENT_EXTENSIONS.has(extname(entry.name).toLowerCase()) ? [entryPath] : [];
  }));

  return files.flat();
}

/**
 * @typedef {{ file: string, line: number, message: string }} Finding
 */

/**
 * Scan Markdown and MDX documentation for unsupported current-state claims.
 *
 * @param {string[]} paths
 * @returns {Promise<Finding[]>}
 */
export async function scanFiles(paths) {
  const files = (await Promise.all(paths.map(collectDocumentFiles))).flat().sort();
  const findings = [];

  for (const file of files) {
    const contents = await readFile(file, 'utf8');
    const lines = contents.split(/\r?\n/);

    for (const [index, line] of lines.entries()) {
      for (const claim of CLAIMS) {
        const matches = claim.matches ? claim.matches(line) : claim.pattern.test(line);
        if (
          matches
          && !(claim.canBeNegated && hasExplicitLlmNegation(line))
          && !(claim.allowedWhen && claim.allowedWhen(line))
        ) {
          findings.push({ file, line: index + 1, message: claim.message });
        }
      }
    }

    if (isGatewayOperatorsPath(file)) {
      findings.push({
        file,
        line: 1,
        message: 'Gateway operator documentation is prohibited',
      });
    } else if (isGatewayPath(file) && !contents.includes('Developer Preview')) {
      findings.push({
        file,
        line: 1,
        message: 'Gateway documentation must include the exact label "Developer Preview"',
      });
    }

    if (isGuardianPath(file) && !contents.includes('Developer Preview')) {
      findings.push({
        file,
        line: 1,
        message: 'Nava Guardian documentation must include the exact label "Developer Preview"',
      });
    }

    if (isNavaClawPath(file) && !contents.includes('Developer Preview')) {
      findings.push({
        file,
        line: 1,
        message: 'NavaClaw documentation must include the exact label "Developer Preview"',
      });
    }

    if (isGuardianOverview(file) && !/\bverdict-only\b|\badvisory\b/i.test(contents)) {
      findings.push({
        file,
        line: 1,
        message: 'Guardian overview must describe Guardian as verdict-only or advisory',
      });
    }
  }

  return findings;
}

async function main() {
  const paths = process.argv.slice(2);
  const findings = await scanFiles(paths.length > 0 ? paths : [resolve('src/pages')]);

  for (const finding of findings) {
    console.error(`${finding.file}:${finding.line}: ${finding.message}`);
  }

  if (findings.length > 0) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
