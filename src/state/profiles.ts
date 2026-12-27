export type ProfileId = 'georgie' | 'rene';

export interface LevelRecord {
  bestTimeMs: number | null;
  fewestDeaths: number | null;
  crystalCollected: boolean;
  deaths: number;
}

export interface ProfileRecord {
  id: ProfileId;
  displayName: string;
  totalDeaths: number;
  levels: Record<string, LevelRecord>;
}

export interface ClearSummary {
  profile: ProfileRecord;
  levelRecord: LevelRecord;
  isNewBestTime: boolean;
  isNewFewestDeaths: boolean;
  isFirstCrystal: boolean;
}

export interface RivalryVerdict {
  winner: ProfileId | 'tie' | null;
  headline: string;
  fasterTime: ProfileId | 'tie' | null;
  fewerDeaths: ProfileId | 'tie' | null;
  crystalHolder: ProfileId | 'both' | null;
}

export interface CampaignSummary {
  clearedCount: number;
  totalLevels: number;
  crystalCount: number;
  crowns: number;
  totalBestTimeMs: number | null;
}

export interface CampaignRivalryVerdict {
  winner: ProfileId | 'tie' | null;
  headline: string;
  georgie: CampaignSummary;
  rene: CampaignSummary;
}

const STORAGE_KEY = 'no_checkpoints_grandpa_profiles_v1';
const LEGACY_LEVEL_1_ID = 'dim-01-sub-basement-zeta';

export const PROFILE_DISPLAY_NAMES: Record<ProfileId, string> = {
  georgie: 'Georgie',
  rene: 'René',
};

export function createEmptyLevelRecord(): LevelRecord {
  return {
    bestTimeMs: null,
    fewestDeaths: null,
    crystalCollected: false,
    deaths: 0,
  };
}

function defaultProfile(id: ProfileId): ProfileRecord {
  return {
    id,
    displayName: PROFILE_DISPLAY_NAMES[id],
    totalDeaths: 0,
    levels: {},
  };
}

function sanitizeLevelRecord(raw: unknown): LevelRecord {
  if (!raw || typeof raw !== 'object') return createEmptyLevelRecord();
  const obj = raw as Record<string, unknown>;
  const bestTimeMs =
    typeof obj.bestTimeMs === 'number' && Number.isFinite(obj.bestTimeMs) && obj.bestTimeMs >= 0
      ? obj.bestTimeMs
      : null;
  const fewestDeaths =
    typeof obj.fewestDeaths === 'number' &&
    Number.isFinite(obj.fewestDeaths) &&
    obj.fewestDeaths >= 0
      ? Math.floor(obj.fewestDeaths)
      : null;
  const crystalCollected = obj.crystalCollected === true;
  const deaths =
    typeof obj.deaths === 'number' && Number.isFinite(obj.deaths) && obj.deaths >= 0
      ? Math.floor(obj.deaths)
      : 0;

  return { bestTimeMs, fewestDeaths, crystalCollected, deaths };
}

function sanitizeRecord(id: ProfileId, raw: unknown): ProfileRecord {
  if (!raw || typeof raw !== 'object') return defaultProfile(id);
  const obj = raw as Record<string, unknown>;

  const totalDeaths =
    typeof obj.totalDeaths === 'number' && Number.isFinite(obj.totalDeaths) && obj.totalDeaths >= 0
      ? Math.floor(obj.totalDeaths)
      : 0;

  const levels: Record<string, LevelRecord> = {};
  if (obj.levels && typeof obj.levels === 'object') {
    for (const [levelId, rec] of Object.entries(obj.levels as Record<string, unknown>)) {
      levels[levelId] = sanitizeLevelRecord(rec);
    }
  }

  // Seamless migration from Milestone 1 flat format into Level 1's per-level slot
  if (!levels[LEGACY_LEVEL_1_ID]) {
    const legacyBest =
      typeof obj.bestTimeMs === 'number' && Number.isFinite(obj.bestTimeMs) && obj.bestTimeMs >= 0
        ? obj.bestTimeMs
        : null;
    const legacyFewest =
      typeof obj.fewestDeaths === 'number' &&
      Number.isFinite(obj.fewestDeaths) &&
      obj.fewestDeaths >= 0
        ? Math.floor(obj.fewestDeaths)
        : null;
    const legacyCrystal = obj.crystalCollected === true;

    if (legacyBest !== null || legacyCrystal || totalDeaths > 0) {
      levels[LEGACY_LEVEL_1_ID] = {
        bestTimeMs: legacyBest,
        fewestDeaths: legacyFewest,
        crystalCollected: legacyCrystal,
        deaths: totalDeaths,
      };
    }
  }

  return {
    id,
    displayName: PROFILE_DISPLAY_NAMES[id],
    totalDeaths,
    levels,
  };
}

export function getLevelRecord(profile: ProfileRecord, levelId: string): LevelRecord {
  return profile.levels[levelId] ?? createEmptyLevelRecord();
}

export function loadProfiles(): Record<ProfileId, ProfileRecord> {
  const defaults: Record<ProfileId, ProfileRecord> = {
    georgie: defaultProfile('georgie'),
    rene: defaultProfile('rene'),
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      georgie: sanitizeRecord('georgie', parsed?.georgie),
      rene: sanitizeRecord('rene', parsed?.rene),
    };
  } catch {
    return defaults;
  }
}

function saveProfiles(data: Record<ProfileId, ProfileRecord>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode failures silently.
  }
}

export function recordDeath(profileId: ProfileId, levelId: string): ProfileRecord {
  const all = loadProfiles();
  const profile = all[profileId];
  profile.totalDeaths += 1;
  const lvl = profile.levels[levelId] ?? createEmptyLevelRecord();
  lvl.deaths += 1;
  profile.levels[levelId] = lvl;
  saveProfiles(all);
  return profile;
}

export function recordLevelClear(
  profileId: ProfileId,
  levelId: string,
  timeMs: number,
  sessionDeaths: number,
  gotCrystal: boolean
): ClearSummary {
  const all = loadProfiles();
  const profile = all[profileId];
  const lvl = profile.levels[levelId] ?? createEmptyLevelRecord();

  const roundedTime = Math.max(0, Math.round(timeMs));
  const cleanDeaths = Math.max(0, Math.floor(sessionDeaths));

  const isNewBestTime = lvl.bestTimeMs === null || roundedTime < lvl.bestTimeMs;
  if (isNewBestTime) {
    lvl.bestTimeMs = roundedTime;
  }

  const isNewFewestDeaths = lvl.fewestDeaths === null || cleanDeaths < lvl.fewestDeaths;
  if (isNewFewestDeaths) {
    lvl.fewestDeaths = cleanDeaths;
  }

  const isFirstCrystal = gotCrystal && !lvl.crystalCollected;
  if (gotCrystal) {
    lvl.crystalCollected = true;
  }

  profile.levels[levelId] = lvl;
  saveProfiles(all);
  return { profile, levelRecord: lvl, isNewBestTime, isNewFewestDeaths, isFirstCrystal };
}

export function formatTimeMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '--:--.--';
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(min)}:${pad(sec)}.${pad(cs)}`;
}

export function computeLevelRivalryVerdict(
  georgieProfile: ProfileRecord,
  reneProfile: ProfileRecord,
  levelId: string
): RivalryVerdict {
  const georgie = getLevelRecord(georgieProfile, levelId);
  const rene = getLevelRecord(reneProfile, levelId);

  const gCleared = georgie.bestTimeMs !== null;
  const rCleared = rene.bestTimeMs !== null;

  let fasterTime: ProfileId | 'tie' | null = null;
  if (gCleared && !rCleared) fasterTime = 'georgie';
  else if (rCleared && !gCleared) fasterTime = 'rene';
  else if (gCleared && rCleared) {
    if (georgie.bestTimeMs! < rene.bestTimeMs!) fasterTime = 'georgie';
    else if (rene.bestTimeMs! < georgie.bestTimeMs!) fasterTime = 'rene';
    else fasterTime = 'tie';
  }

  let fewerDeaths: ProfileId | 'tie' | null = null;
  if (georgie.fewestDeaths !== null && rene.fewestDeaths === null) fewerDeaths = 'georgie';
  else if (rene.fewestDeaths !== null && georgie.fewestDeaths === null) fewerDeaths = 'rene';
  else if (georgie.fewestDeaths !== null && rene.fewestDeaths !== null) {
    if (georgie.fewestDeaths < rene.fewestDeaths) fewerDeaths = 'georgie';
    else if (rene.fewestDeaths < georgie.fewestDeaths) fewerDeaths = 'rene';
    else fewerDeaths = 'tie';
  }

  let crystalHolder: ProfileId | 'both' | null = null;
  if (georgie.crystalCollected && rene.crystalCollected) crystalHolder = 'both';
  else if (georgie.crystalCollected) crystalHolder = 'georgie';
  else if (rene.crystalCollected) crystalHolder = 'rene';

  if (!gCleared && !rCleared) {
    return {
      winner: null,
      headline: 'NO SURVIVORS YET — GEORGIE UP FIRST!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (gCleared && !rCleared) {
    return {
      winner: 'georgie',
      headline: 'GEORGIE LEADS — ONLY DIMENSION SURVIVOR!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (rCleared && !gCleared) {
    return {
      winner: 'rene',
      headline: 'RENÉ LEADS — ONLY DIMENSION SURVIVOR!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }

  // Both cleared: rank by best time -> fewest deaths -> crystal.
  if (fasterTime === 'georgie') {
    return {
      winner: 'georgie',
      headline: 'GEORGIE IS WINNING — FASTER ESCAPE!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (fasterTime === 'rene') {
    return {
      winner: 'rene',
      headline: 'RENÉ IS WINNING — FASTER ESCAPE!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (fewerDeaths === 'georgie') {
    return {
      winner: 'georgie',
      headline: 'GEORGIE IS WINNING — TIED TIME, FEWER DEATHS!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (fewerDeaths === 'rene') {
    return {
      winner: 'rene',
      headline: 'RENÉ IS WINNING — TIED TIME, FEWER DEATHS!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (crystalHolder === 'georgie') {
    return {
      winner: 'georgie',
      headline: 'GEORGIE IS WINNING — CRYSTAL TIEBREAKER!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }
  if (crystalHolder === 'rene') {
    return {
      winner: 'rene',
      headline: 'RENÉ IS WINNING — CRYSTAL TIEBREAKER!',
      fasterTime,
      fewerDeaths,
      crystalHolder,
    };
  }

  return {
    winner: 'tie',
    headline: 'DEAD HEAT — DEMAND A REMATCH!',
    fasterTime,
    fewerDeaths,
    crystalHolder,
  };
}

export function computeCampaignRivalryVerdict(
  georgieProfile: ProfileRecord,
  reneProfile: ProfileRecord,
  levelIds: readonly string[]
): CampaignRivalryVerdict {
  const summarize = (profile: ProfileRecord, id: ProfileId): CampaignSummary => {
    let clearedCount = 0;
    let crystalCount = 0;
    let crowns = 0;
    let sumTime = 0;

    for (const lid of levelIds) {
      const rec = getLevelRecord(profile, lid);
      if (rec.bestTimeMs !== null) {
        clearedCount += 1;
        sumTime += rec.bestTimeMs;
      }
      if (rec.crystalCollected) crystalCount += 1;
      const verdict = computeLevelRivalryVerdict(georgieProfile, reneProfile, lid);
      if (verdict.winner === id) crowns += 1;
    }

    return {
      clearedCount,
      totalLevels: levelIds.length,
      crystalCount,
      crowns,
      totalBestTimeMs: clearedCount === levelIds.length && levelIds.length > 0 ? sumTime : null,
    };
  };

  const georgie = summarize(georgieProfile, 'georgie');
  const rene = summarize(reneProfile, 'rene');

  if (georgie.clearedCount === 0 && rene.clearedCount === 0) {
    return {
      winner: null,
      headline: 'WORLD 1: NO SURVIVORS YET — GEORGIE UP FIRST!',
      georgie,
      rene,
    };
  }

  const compare = (g: number, r: number): ProfileId | null =>
    g > r ? 'georgie' : r > g ? 'rene' : null;

  const byCleared = compare(georgie.clearedCount, rene.clearedCount);
  if (byCleared) {
    const name = byCleared === 'georgie' ? 'GEORGIE' : 'RENÉ';
    const lead = byCleared === 'georgie' ? georgie.clearedCount : rene.clearedCount;
    return {
      winner: byCleared,
      headline: `${name} LEADS WORLD 1 — ${lead}/${levelIds.length} DIMENSIONS CLEARED!`,
      georgie,
      rene,
    };
  }

  const byCrowns = compare(georgie.crowns, rene.crowns);
  if (byCrowns) {
    const name = byCrowns === 'georgie' ? 'GEORGIE' : 'RENÉ';
    return {
      winner: byCrowns,
      headline: `${name} LEADS WORLD 1 — ${georgie.crowns} TO ${rene.crowns} CROWNS!`,
      georgie,
      rene,
    };
  }

  const byCrystals = compare(georgie.crystalCount, rene.crystalCount);
  if (byCrystals) {
    const name = byCrystals === 'georgie' ? 'GEORGIE' : 'RENÉ';
    return {
      winner: byCrystals,
      headline: `${name} LEADS WORLD 1 — CRYSTAL TIEBREAKER!`,
      georgie,
      rene,
    };
  }

  if (georgie.totalBestTimeMs !== null && rene.totalBestTimeMs !== null) {
    if (georgie.totalBestTimeMs < rene.totalBestTimeMs) {
      return {
        winner: 'georgie',
        headline: 'GEORGIE LEADS WORLD 1 — FASTER TOTAL TIME!',
        georgie,
        rene,
      };
    }
    if (rene.totalBestTimeMs < georgie.totalBestTimeMs) {
      return {
        winner: 'rene',
        headline: 'RENÉ LEADS WORLD 1 — FASTER TOTAL TIME!',
        georgie,
        rene,
      };
    }
  }

  return {
    winner: 'tie',
    headline: `WORLD 1 TIED — ${georgie.crowns} TO ${rene.crowns} CROWNS!`,
    georgie,
    rene,
  };
}
