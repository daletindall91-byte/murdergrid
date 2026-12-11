/** Milder wording, for players who switch graphic content off. */
export function soften(s: string): string {
  return s
    .replace(/\bfucking\b/gi, 'bloody')
    .replace(/\bfucked\b/gi, 'ruined')
    .replace(/\bfuck off\b/gi, 'go away')
    .replace(/\bthe fuck\b/gi, 'the hell')
    .replace(/\bfuck\b/gi, 'damn')
    .replace(/\bpiece of shit\b/gi, 'piece of work')
    .replace(/\bshit\b/gi, 'rubbish')
    .replace(/\bbastards?\b/gi, 'swine')
    .replace(/\bbitch\b/gi, 'cow')
    .replace(/\bpissed\b/gi, 'drunk');
}

