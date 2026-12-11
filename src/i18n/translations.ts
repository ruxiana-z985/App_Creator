import type { ProjectId } from '../design/tokens';

export type Language = 'en' | 'am';

/**
 * TRANSLATION NOTICE:
 * All Amharic (Ge'ez) strings in this file are preliminary drafts marked
 * NEEDS NATIVE-SPEAKER REVIEW before classroom pilot.
 */
export const AMHARIC_REVIEW_STATUS = 'NEEDS NATIVE-SPEAKER REVIEW' as const;

export interface ProjectCatalogItem {
  id: ProjectId;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  buttonGoal: Record<Language, string>;
  componentsList: string[];
  starterSketch: string[][];
}

function makeGrid(coords: Array<[number, number, string]>): string[][] {
  const grid: string[][] = Array.from({ length: 16 }, () => Array<string>(16).fill(''));
  for (const [r, c, hex] of coords) {
    if (r >= 0 && r < 16 && c >= 0 && c < 16) {
      grid[r][c] = hex;
    }
  }
  return grid;
}

function rectCoords(r1: number, c1: number, r2: number, c2: number, hex: string): Array<[number, number, string]> {
  const out: Array<[number, number, string]> = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      if (r === r1 || r === r2 || c === c1 || c === c2) {
        out.push([r, c, hex]);
      }
    }
  }
  return out;
}

function fillCoords(r1: number, c1: number, r2: number, c2: number, hex: string): Array<[number, number, string]> {
  const out: Array<[number, number, string]> = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      out.push([r, c, hex]);
    }
  }
  return out;
}

export const projectCatalog: Record<ProjectId, ProjectCatalogItem> = {
  P01: {
    id: 'P01',
    title: {
      en: 'Homework Due Checker',
      am: 'የቤት ስራ መከታተያ',
    },
    summary: {
      en: 'Save each school subject and its due day so nothing gets forgotten before assembly.',
      am: 'ምንም ነገር እንዳይረሳ የትምህርት ዓይነቱን እና የመጨረሻ ቀኑን ያስቀምጡ።',
    },
    buttonGoal: {
      en: 'Tap Add Homework to join Subject + Due Day onto your checklist.',
      am: 'ትምህርቱን እና ቀኑን ወደ ዝርዝርዎ ለመጨመር "የቤት ስራ ጨምር" የሚለውን ይጫኑ።',
    },
    componentsList: ['LabelTitle', 'TextBoxSubject', 'TextBoxDue', 'ButtonAdd', 'LabelHomeworkList'],
    starterSketch: makeGrid([
      ...fillCoords(2, 3, 13, 12, '#FFFFFF'),
      ...rectCoords(2, 3, 13, 12, '#3730A3'),
      ...fillCoords(2, 3, 13, 4, '#3730A3'),
      [5, 6, '#1D4ED8'], [5, 7, '#1D4ED8'], [5, 8, '#1D4ED8'], [5, 9, '#1D4ED8'],
      [8, 7, '#047857'], [9, 8, '#047857'], [8, 9, '#047857'], [7, 10, '#047857'],
    ]),
  },
  P02: {
    id: 'P02',
    title: {
      en: 'Pocket-Money Tracker',
      am: 'የኪስ ገንዘብ መከታተያ',
    },
    summary: {
      en: 'Type pocket money received or spent in Birr and watch your balance total update.',
      am: 'የተቀበሉትን ወይም ያወጡትን የኪስ ገንዘብ በብር በማስገባት ጠቅላላ ድምሩን ይከታተሉ።',
    },
    buttonGoal: {
      en: 'Tap + Add Birr to validate the number and add it to your running total.',
      am: 'ቁጥሩን አረጋግጦ ወደ ጠቅላላው ድምር ለመጨመር "+ ብር ጨምር" የሚለውን ይጫኑ።',
    },
    componentsList: ['LabelBalance', 'TextBoxAmount (NumbersOnly)', 'ButtonAddMoney', 'LabelStatus'],
    starterSketch: makeGrid([
      ...fillCoords(4, 3, 12, 12, '#0F766E'),
      ...rectCoords(4, 3, 12, 12, '#0F172A'),
      ...fillCoords(6, 5, 10, 10, '#CCFBF1'),
      [8, 7, '#B45309'], [8, 8, '#B45309'], [7, 7, '#B45309'], [9, 8, '#B45309'],
      [2, 6, '#B45309'], [2, 7, '#B45309'], [2, 8, '#B45309'], [2, 9, '#B45309'],
    ]),
  },
  P03: {
    id: 'P03',
    title: {
      en: 'Chore Stars',
      am: 'የቤት ስራ ኮከቦች',
    },
    summary: {
      en: 'Record chores you finish at home and grow your own personal star counter.',
      am: 'በቤት ውስጥ የጨረሱትን ስራ በመመዝገብ የግል ኮከብዎን ይቁጠሩ።',
    },
    buttonGoal: {
      en: 'Tap I Did a Chore! to add +1 to your count and draw another star.',
      am: '+1 ለመጨመር እና ኮከብ ለማሳየት "ስራ ሰርቻለሁ!" የሚለውን ይጫኑ።',
    },
    componentsList: ['TextBoxChore', 'ButtonEarnStar', 'LabelStarSymbols', 'LabelStarCount', 'LabelMessage'],
    starterSketch: makeGrid([
      [2, 7, '#B45309'], [2, 8, '#B45309'],
      [3, 7, '#B45309'], [3, 8, '#B45309'],
      [4, 6, '#B45309'], [4, 7, '#6D28D9'], [4, 8, '#6D28D9'], [4, 9, '#B45309'],
      ...fillCoords(5, 2, 6, 13, '#B45309'),
      ...fillCoords(7, 4, 9, 11, '#6D28D9'),
      [10, 4, '#B45309'], [10, 5, '#B45309'], [10, 10, '#B45309'], [10, 11, '#B45309'],
      [11, 3, '#B45309'], [11, 4, '#B45309'], [11, 11, '#B45309'], [11, 12, '#B45309'],
    ]),
  },
  P04: {
    id: 'P04',
    title: {
      en: 'Fare & Shopping Total',
      am: 'የትራንስፖርት እና የግብይት ድምር',
    },
    summary: {
      en: 'Multiply item price by quantity in Birr and add each line to a grand receipt total.',
      am: 'የአንዱን ዋጋ በብዛት በማባዛት ጠቅላላ የግብይት እና የታክሲ ድምርን ያስሉ።',
    },
    buttonGoal: {
      en: 'Tap Add to Total to compute Price × Quantity and update Grand Total.',
      am: 'ዋጋ × ብዛትን አስልቶ ጠቅላላውን ለማሳየት "ወደ ድምር ጨምር" የሚለውን ይጫኑ።',
    },
    componentsList: ['TextBoxItem', 'TextBoxPrice', 'TextBoxQty', 'ButtonCalculateAdd', 'LabelGrandTotal'],
    starterSketch: makeGrid([
      ...rectCoords(5, 2, 12, 13, '#0369A1'),
      ...fillCoords(6, 3, 11, 12, '#E0F2FE'),
      [3, 4, '#9A3412'], [4, 4, '#9A3412'], [3, 11, '#9A3412'], [4, 11, '#9A3412'],
      [3, 5, '#9A3412'], [3, 6, '#9A3412'], [3, 9, '#9A3412'], [3, 10, '#9A3412'],
      [8, 4, '#0369A1'], [8, 6, '#0369A1'], [8, 8, '#0369A1'], [8, 10, '#0369A1'],
      [10, 4, '#0369A1'], [10, 6, '#0369A1'], [10, 8, '#0369A1'], [10, 10, '#0369A1'],
    ]),
  },
};

export interface Dictionary {
  brandName: string;
  navHome: string;
  navLesson: string;
  navGallery: string;
  navPrototype: string;
  navFacilitator: string;
  illustrativeBanner: string;
  langEnglish: string;
  langAmharic: string;
  reducedMotionLabel: string;
  soundOffLabel: string;
  soundOnLabel: string;
  offlineReady: string;
  offlineActive: string;
  installApp: string;
  s01Title: string;
  s01Subtitle: string;
  s01CohortLabel: string;
  s01SeatLabel: string;
  s01RosterHeading: string;
  s01FakeRosterNotice: string;
  s01ConfirmHeading: string;
  s01ConfirmYes: string;
  s01ConfirmNotMe: string;
  s01PrivacyNote: string;
  s01StartButton: string;
  s01DemoButton: string;
  s01ValidationError: string;
  s01ResumeBanner: string;
  s01ResumeButton: string;
  s01StartFreshButton: string;
  s02Title: string;
  s02Skip: string;
  s02Replay: string;
  s02Pause: string;
  s02Resume: string;
  s02Prev: string;
  s02Next: string;
  s02ChooseApp: string;
  s02CaptionOnly: string;
  s03Title: string;
  s03Subtitle: string;
  s03SelectButton: string;
  s03BackIntro: string;
  s04Title: string;
  s04Subtitle: string;
  s04ComponentsHeading: string;
  s04ButtonGoalHeading: string;
  s04ScreenPreviewHeading: string;
  s04OpenStudio: string;
  s04ChangeProject: string;
  s05Title: string;
  s05Subtitle: string;
  s05Paint: string;
  s05Erase: string;
  s05Undo: string;
  s05Redo: string;
  s05Reset: string;
  s05ResetConfirmTitle: string;
  s05ResetConfirmBody: string;
  s05ResetConfirmYes: string;
  s05ResetConfirmCancel: string;
  s05Clear: string;
  s05Starter: string;
  s05HintToggle: string;
  s05SaveIcon: string;
  s05Autosaved: string;
  s05SavingDraft: string;
  s05SaveFailedTitle: string;
  s05SaveFailedMessage: string;
  s05RetrySave: string;
  s05EmptyWarning: string;
  s05PreviewButton: string;
  s06Title: string;
  s06Subtitle: string;
  s06LooksGoodSave: string;
  s06KeepEditing: string;
  s06Download128: string;
  s06Download512: string;
  s06Download96: string;
  s06EditIcon: string;
  s06ContinueHandoff: string;
  s06SavedNotice: string;
  s06ExportEvents: string;
  s07Title: string;
  s07Subtitle: string;
  s07StartBuilding: string;
  s07SaveIconComputer: string;
  s07SavedToDownloadsHint: string;
  s07IconGuideHeading: string;
  s07OpenAppInventor: string;
  s07CheckingConnection: string;
  s07LaunchReadyNote: string;
  s07ConfirmOpened: string;
  s07ReportFailed: string;
  s07OfflineUnreachableTitle: string;
  s07OfflineUnreachableBody: string;
  s07DownloadOfflineKit: string;
  s07ContinueOfflineKit: string;
  s08BuildingTitle: string;
  s08BuildingSubtitle: string;
  s08ReadyCheck: string;
  s08AiaUnverifiedNotice: string;
  s08Card1Title: string;
  s08Card2Title: string;
  s08Card3Title: string;
  s08Card4Title: string;
  s08ShowDebugHint: string;
  s08FacilitatorKeyHeading: string;
  s08ContinueProgress: string;
  s09Title: string;
  s09Subtitle: string;
  s09FacilitatorVisibilityNote: string;
  s09BackToKit: string;
  s09ReadyCheck: string;
  s10Title: string;
  s10Subtitle: string;
  s10PauseTip: string;
  s10HelpDesignOpportunity: string;
  s10PinGateHeading: string;
  s10PinGateHint: string;
  s10UnlockCheckBtn: string;
  s10SkillNotYet: string;
  s10SkillSupport: string;
  s10SkillIndependent: string;
  s10RubricHeading: string;
  s10NoMasteryClaimNote: string;
  s10RecordHelpBtn: string;
  s10FacilitatorNoteLabel: string;
  s10FacilitatorNoteWarning: string;
  s10TellUsHeading: string;
  s10TellUsSubtitle: string;
  s10NoMediaRecordingNote: string;
  s10ExplainShowPrivately: string;
  s10ExplainSayAloud: string;
  s10ExplainWriteIt: string;
  s10ExplainWithFacilitator: string;
  s10ExplainSkip: string;
  s10WriteLocalLabel: string;
  s10FeedbackHeading: string;
  s10FeedbackSubtitle: string;
  s10FeedbackSkip: string;
  s10FeedbackSave: string;
  s10SkipAllComplete: string;
  s10CompleteLesson: string;
  completedTitle: string;
  completedSubtitle: string;
  facilitatorTitle: string;
  facilitatorSubtitle: string;
  facilitatorPinLabel: string;
  facilitatorUnlock: string;
  facilitatorSetupLocalPin: string;
  facilitatorWrongPin: string;
  facilitatorAggregateHeading: string;
  facilitatorRosterHeading: string;
  facilitatorResetSession: string;
  stepLabels: string[];
}

export const translations: Record<Language, Dictionary> = {
  en: {
    brandName: 'Gursha Grade 7 Studio',
    navHome: 'Overview',
    navLesson: 'Lesson App',
    navGallery: 'Design Gallery',
    navPrototype: 'Prototype',
    navFacilitator: 'Facilitator',
    illustrativeBanner: 'D009 Offline-First PWA · Local IndexedDB Queue · No Server-Side Student Data',
    langEnglish: 'English',
    langAmharic: 'አማርኛ',
    reducedMotionLabel: 'Reduced Motion',
    soundOffLabel: 'Sound: Off',
    soundOnLabel: 'Sound: Muted (Safe)',
    offlineReady: 'Offline-ready local bundle',
    offlineActive: 'Offline mode — saving locally in browser',
    installApp: 'Install App',
    s01Title: 'S01 · Student Identity',
    s01Subtitle: 'Pick your name from the classroom roster and confirm your seat to begin.',
    s01CohortLabel: 'Cohort Code',
    s01SeatLabel: 'Seat Token',
    s01RosterHeading: 'Classroom Roster',
    s01FakeRosterNotice: 'ILLUSTRATIVE DEMO ROSTER (CLEARLY FAKE SEED NAMES, NOT REAL STUDENTS)',
    s01ConfirmHeading: 'Confirm Your Seat',
    s01ConfirmYes: 'Yes, that is me — Start Lesson',
    s01ConfirmNotMe: 'No, that’s not me',
    s01PrivacyNote: 'Privacy protection: Only your pseudonymous seat ID is recorded in lesson events.',
    s01StartButton: 'Start Lesson',
    s01DemoButton: 'Fill Illustrative Demo Seat',
    s01ValidationError: 'Please select a seat from the roster or enter a valid cohort and seat token.',
    s01ResumeBanner: 'Saved session found from earlier. Resume right where you left off.',
    s01ResumeButton: 'Resume My Lesson',
    s01StartFreshButton: 'Switch Seat',
    s02Title: 'S02 · Mission Introduction',
    s02Skip: 'Skip Intro',
    s02Replay: 'Replay',
    s02Pause: 'Pause',
    s02Resume: 'Resume',
    s02Prev: 'Previous Beat',
    s02Next: 'Next Beat',
    s02ChooseApp: 'Choose My App',
    s02CaptionOnly: 'Captions Only',
    s03Title: 'S03 · Choose One App to Build',
    s03Subtitle: 'Each of the four apps solves a different everyday task. None is worth more points than another.',
    s03SelectButton: 'Select This App',
    s03BackIntro: 'Back to Mission Intro',
    s04Title: 'S04 · Project Confirmation',
    s04Subtitle: 'Confirm your choice below: first you will paint your app icon, then build this screen and Button.Click event.',
    s04ComponentsHeading: 'Components You Will Build',
    s04ButtonGoalHeading: 'Your Button.Click Goal',
    s04ScreenPreviewHeading: 'What You Will Build on Screen1',
    s04OpenStudio: 'Yes, this one',
    s04ChangeProject: 'Change my choice',
    s05Title: 'S05 · Pixel Icon Studio (16×16)',
    s05Subtitle: 'Paint a bold, readable icon using your project’s high-contrast palette. Drag or use Arrow keys + Space.',
    s05Paint: 'Draw',
    s05Erase: 'Erase',
    s05Undo: 'Undo',
    s05Redo: 'Redo',
    s05Reset: 'Reset',
    s05ResetConfirmTitle: 'Reset Icon Canvas?',
    s05ResetConfirmBody: 'This will clear all painted squares on your 16×16 grid. You can still Undo right after.',
    s05ResetConfirmYes: 'Yes, Reset Grid',
    s05ResetConfirmCancel: 'Cancel',
    s05Clear: 'Clear',
    s05Starter: 'Load Starter Sketch',
    s05HintToggle: 'Show Guide Grid',
    s05SaveIcon: 'Save icon',
    s05Autosaved: 'Draft saved locally',
    s05SavingDraft: 'Saving draft…',
    s05SaveFailedTitle: 'Could not save your icon',
    s05SaveFailedMessage: 'Your drawing is still safe on screen. Try saving again.',
    s05RetrySave: 'Retry Save',
    s05EmptyWarning: 'Paint at least 4 squares (or load a starter sketch) before previewing.',
    s05PreviewButton: 'Preview icon',
    s06Title: 'S06 · Icon Preview & PNG Export',
    s06Subtitle: 'Check how your icon looks at phone scale, save it locally, and export crisp 128×128 PNG pixels.',
    s06LooksGoodSave: 'Looks good, save',
    s06KeepEditing: 'Keep editing',
    s06Download128: 'Export 128×128 PNG (Crisp)',
    s06Download512: 'Download 512×512 PNG',
    s06Download96: 'Export 96×96 Compact PNG',
    s06EditIcon: 'Keep editing',
    s06ContinueHandoff: 'Continue to App Inventor Handoff (S07)',
    s06SavedNotice: 'Icon saved locally! Ready to export PNG for MIT App Inventor Screen1.Icon.',
    s06ExportEvents: 'Export Events File (JSON)',
    s07Title: 'S07 · MIT App Inventor Handoff',
    s07Subtitle: 'Save your icon file first, follow the 3-step import guide, then check your internet connection to open MIT App Inventor.',
    s07StartBuilding: 'Continue to Build Kit (S08)',
    s07SaveIconComputer: 'Save icon to this computer',
    s07SavedToDownloadsHint: 'Predictable filename in Downloads for MIT App Inventor Media upload:',
    s07IconGuideHeading: 'How to Import Your Icon into App Inventor (Screen1.Icon)',
    s07OpenAppInventor: 'Open App Inventor',
    s07CheckingConnection: 'Checking connection to MIT App Inventor…',
    s07LaunchReadyNote: 'Connection check succeeded. Open App Inventor in a new tab below, then confirm whether the workspace actually loaded.',
    s07ConfirmOpened: 'Confirm: App Inventor workspace opened — Start Building (S08)',
    s07ReportFailed: 'Page failed to load / Blocked — Use Offline Fallback',
    s07OfflineUnreachableTitle: 'MIT App Inventor is unreachable right now',
    s07OfflineUnreachableBody: 'No problem — your icon is safe on this computer. Download the offline task cards bundle or continue to the offline Build Kit and Progress tracker.',
    s07DownloadOfflineKit: 'Download Offline Task Cards (HTML)',
    s07ContinueOfflineKit: 'Continue Offline to Build Kit & Progress (S08)',
    s08BuildingTitle: 'S08 · Project Task Cards (From-Blank Kit)',
    s08BuildingSubtitle: 'Follow Cards 1–4 in order to build Screen1, wire your Button.Click event, test sample inputs, and solve the debug challenge.',
    s08ReadyCheck: 'Ready for Facilitator Check (S10)',
    s08AiaUnverifiedNotice: 'D005 Honesty Notice: Starter .aia template import on school PCs is UNVERIFIED. Build from a blank project using the exact components and blocks below.',
    s08Card1Title: 'Card 1 · Design Screen1',
    s08Card2Title: 'Card 2 · Program Button.Click',
    s08Card3Title: 'Card 3 · Test Your App',
    s08Card4Title: 'Card 4 · Debugging Challenge',
    s08ShowDebugHint: 'Show Debug Hint',
    s08FacilitatorKeyHeading: 'Facilitator Answer Key & Rubric (Click to Expand)',
    s08ContinueProgress: 'Continue to Lesson Progress (S09)',
    s09Title: 'S09 · Lesson Progress Check-In',
    s09Subtitle: 'Tick the steps you have completed so far. Take your time — every creator moves at their own pace.',
    s09FacilitatorVisibilityNote: 'Visible to your facilitator on this station so they know how to support you at check-in.',
    s09BackToKit: 'Back to Build Kit (S08)',
    s09ReadyCheck: 'Ready for Facilitator Check (S10)',
    s10Title: 'S10 · Facilitator Check, Optional Sharing & Feedback',
    s10Subtitle: 'Share how your app works if you want to, leave optional feedback, and call your facilitator for a quick PIN-gated check-in.',
    s10PauseTip: 'Facilitator note: do not interpret every pause as confusion.',
    s10HelpDesignOpportunity: 'Help requests signal design opportunities, not student or facilitator failure.',
    s10PinGateHeading: 'Facilitator Check (PIN-Gated)',
    s10PinGateHint: 'Enter Facilitator PIN to unlock the 7-skill checklist, project rubric, and local facilitator note.',
    s10UnlockCheckBtn: 'Unlock Facilitator Check',
    s10SkillNotYet: 'Not yet seen',
    s10SkillSupport: 'Seen with support',
    s10SkillIndependent: 'Seen independently',
    s10RubricHeading: 'Project-Specific Evidence Rubric (Stage 3)',
    s10NoMasteryClaimNote: 'Single-lesson demonstration only — never reported as programming mastery.',
    s10RecordHelpBtn: 'Record Help Request',
    s10FacilitatorNoteLabel: 'Optional Short Facilitator Note (Local Only)',
    s10FacilitatorNoteWarning: 'Privacy check: Do NOT type student real names or personal details. This note stays strictly in local learning_evidence and is excluded from analytics events.',
    s10TellUsHeading: 'Tell us about your app (Optional)',
    s10TellUsSubtitle: 'Choose any comfort format below — or skip anytime. Every option has equal value.',
    s10NoMediaRecordingNote: 'Nothing is recorded by camera or microphone.',
    s10ExplainShowPrivately: 'Show it privately',
    s10ExplainSayAloud: 'Say it out loud',
    s10ExplainWriteIt: 'Write it',
    s10ExplainWithFacilitator: 'Answer with the facilitator',
    s10ExplainSkip: 'Skip explanation',
    s10WriteLocalLabel: 'Short written note (saved locally only — never sent to analytics)',
    s10FeedbackHeading: 'Quick Lesson Experience Check (Optional)',
    s10FeedbackSubtitle: 'Not a test and not required to finish. Helps improve future Grade 7 workshops.',
    s10FeedbackSkip: 'Skip feedback',
    s10FeedbackSave: 'Save feedback',
    s10SkipAllComplete: 'Finish Session (Skip Remaining Checks)',
    s10CompleteLesson: 'Save Verified Check & Finish Lesson',
    completedTitle: 'Lesson Session Complete',
    completedSubtitle: 'Your pseudonymous session and single-lesson evidence have been saved on this PC (no mastery claim). Help requests signal design opportunities, not student or facilitator failure.',
    facilitatorTitle: 'Facilitator Mode (PIN-Gated)',
    facilitatorSubtitle: 'Prepare cohort rosters, monitor aggregate pseudonymous status, reset sessions, and export events.',
    facilitatorPinLabel: 'Enter Facilitator PIN',
    facilitatorUnlock: 'Unlock Facilitator Mode',
    facilitatorSetupLocalPin: 'Set Offline Station PIN (when server env PIN is unset)',
    facilitatorWrongPin: 'Incorrect PIN. Please check your facilitator sheet or environment secret.',
    facilitatorAggregateHeading: 'Aggregate Session Status (Pseudonymous)',
    facilitatorRosterHeading: 'Prepare Cohort & Roster (Isolated Identity Vault)',
    facilitatorResetSession: 'Reset Session',
    stepLabels: ['Identity', 'Mission', 'Projects', 'Confirm', 'Icon Studio', 'Preview', 'Handoff', 'Building', 'Check'],
  },
  am: {
    brandName: 'ጉርሻ የ7ኛ ክፍል ስቱዲዮ',
    navHome: 'አጠቃላይ እይታ',
    navLesson: 'ትምህርት',
    navGallery: 'የዲዛይን ማሳያ',
    navPrototype: 'ሙከራ',
    navFacilitator: 'አስተባባሪ',
    illustrativeBanner: 'D009 ያለ ኢንተርኔት የሚሰራ PWA · በአካባቢው የሚቀመጥ (NEEDS NATIVE-SPEAKER REVIEW)',
    langEnglish: 'English',
    langAmharic: 'አማርኛ',
    reducedMotionLabel: 'እንቅስቃሴ ቀንስ',
    soundOffLabel: 'ድምፅ፡ ዝግ',
    soundOnLabel: 'ድምፅ፡ ዝግ (ደህንነቱ የተጠበቀ)',
    offlineReady: 'ያለ ኢንተርኔት ለመስራት ዝግጁ',
    offlineActive: 'ያለ ኢንተርኔት ሁኔታ — በመሳሪያው ላይ በመቀመጥ ላይ',
    installApp: 'መተግበሪያውን ጫን',
    s01Title: 'S01 · የተማሪ መለያ',
    s01Subtitle: 'ለመጀመር ከዝርዝሩ ውስጥ ስምዎን ይምረጡ እና መቀመጫዎን ያረጋግጡ።',
    s01CohortLabel: 'የክፍል ኮድ',
    s01SeatLabel: 'የመቀመጫ መለያ',
    s01RosterHeading: 'የክፍል ዝርዝር',
    s01FakeRosterNotice: 'የሙከራ ዝርዝር (የውሸት የማሳያ ስሞች — እውነተኛ ተማሪዎች አይደሉም)',
    s01ConfirmHeading: 'መቀመጫዎን ያረጋግጡ',
    s01ConfirmYes: 'አዎ እኔ ነኝ — ትምህርቱን ጀምር',
    s01ConfirmNotMe: 'አይ እኔ አይደለሁም',
    s01PrivacyNote: 'የግላዊነት ጥበቃ፡ በትምህርት ዝግጅቶች ውስጥ የሚቀመጠው የመቀመጫ መለያዎ ብቻ ነው።',
    s01StartButton: 'ትምህርቱን ጀምር',
    s01DemoButton: 'የማሳያ መለያ ሙላ',
    s01ValidationError: 'እባክዎ ከዝርዝሩ ይምረጡ ወይም ትክክለኛ የክፍል ኮድ እና መቀመጫ ያስገቡ።',
    s01ResumeBanner: 'ያቆሙበት የተቀመጠ ትምህርት ተገኝቷል። ካቆሙበት ይቀጥሉ።',
    s01ResumeButton: 'ትምህርቴን ቀጥል',
    s01StartFreshButton: 'መቀመጫ ቀይር',
    s02Title: 'S02 · የተልዕኮ መግቢያ',
    s02Skip: 'መግቢያውን እለፍ',
    s02Replay: 'እንደገና አጫውት',
    s02Pause: 'አቁም',
    s02Resume: 'ቀጥል',
    s02Prev: 'ቀዳሚ',
    s02Next: 'ቀጣይ',
    s02ChooseApp: 'መተግበሪያዬን ምረጥ',
    s02CaptionOnly: 'ጽሑፍ ብቻ',
    s03Title: 'S03 · የሚገነቡትን አንድ መተግበሪያ ይምረጡ',
    s03Subtitle: 'እያንዳንዱ መተግበሪያ የተለየ የዕለት ተዕለት ችግር ይፈታል። ሁሉም እኩል ዋጋ አላቸው።',
    s03SelectButton: 'ይህን መተግበሪያ ምረጥ',
    s03BackIntro: 'ወደ መግቢያ ተመለስ',
    s04Title: 'S04 · የፕሮጀክት ማረጋገጫ',
    s04Subtitle: 'ምርጫዎን ያረጋግጡ፦ መጀመሪያ የመተግበሪያ ምልክትዎን ይሳሉ፣ ከዚያም በMIT App Inventor ውስጥ ይገንቡ።',
    s04ComponentsHeading: 'የሚገነቧቸው ክፍሎች',
    s04ButtonGoalHeading: 'የButton.Click ግብዎ',
    s04ScreenPreviewHeading: 'በScreen1 ላይ የሚገነቡት እይታ',
    s04OpenStudio: 'አዎ፣ ይህንን እፈልጋለሁ',
    s04ChangeProject: 'ምርጫዬን ልቀይር',
    s05Title: 'S05 · የፒክሰል ምልክት ስቱዲዮ (16×16)',
    s05Subtitle: 'ግልጽ የሆነ የመተግበሪያ ምልክት ይሳሉ። በመንካት ወይም በቀስት ቁልፎች + Space መሳል ይችላሉ።',
    s05Paint: 'ሳል',
    s05Erase: 'አጥፋ',
    s05Undo: 'መልስ',
    s05Redo: 'ድገም',
    s05Reset: 'ዳግም አስጀምር',
    s05ResetConfirmTitle: 'ምልክቱን ዳግም ማስጀመር ይፈልጋሉ?',
    s05ResetConfirmBody: 'ይህ በ16×16 ፍርግርግ ላይ ያሉትን ሳጥኖች ያጸዳል። ከፈለጉ ወዲያውኑ መልስን መጫን ይችላሉ።',
    s05ResetConfirmYes: 'አዎ፣ አጽዳ',
    s05ResetConfirmCancel: 'ተወው',
    s05Clear: 'አጽዳ',
    s05Starter: 'መነሻ ንድፍ አስገባ',
    s05HintToggle: 'መመሪያ ፍርግርግ አሳይ',
    s05SaveIcon: 'ምልክቱን አስቀምጥ',
    s05Autosaved: 'ረቂቅ በመሳሪያው ላይ ተቀምጧል',
    s05SavingDraft: 'በመቀመጥ ላይ…',
    s05SaveFailedTitle: 'ምልክቱን ማስቀመጥ አልተቻለም',
    s05SaveFailedMessage: 'ስዕልዎ አሁንም በማያ ገጹ ላይ አለ። እባክዎ እንደገና ይሞክሩ።',
    s05RetrySave: 'እንደገና ሞክር',
    s05EmptyWarning: 'ከማስቀመጥዎ በፊት ቢያንስ 4 ሳጥኖችን ይሳሉ ወይም መነሻ ንድፍ ያስገባሉ።',
    s05PreviewButton: 'ምልክቱን አስቀድመው ይዩ',
    s06Title: 'S06 · የምልክት እይታ እና PNG ማውረጃ',
    s06Subtitle: 'ምልክትዎ በስልክ ላይ እንዴት እንደሚታይ ይመልከቱ፣ ያስቀምጡ እና PNG ያውርዱ።',
    s06LooksGoodSave: 'ጥሩ ነው፣ አስቀምጥ',
    s06KeepEditing: 'ማስተካከል ቀጥል',
    s06Download128: '128×128 PNG አውርድ',
    s06Download512: '512×512 PNG አውርድ',
    s06Download96: '96×96 ትንሽ PNG አውርድ',
    s06EditIcon: 'ማስተካከል ቀጥል',
    s06ContinueHandoff: 'ወደ App Inventor ሽግግር ቀጥል (S07)',
    s06SavedNotice: 'ምልክቱ በመሳሪያው ላይ ተቀምጧል! ለMIT App Inventor Screen1.Icon PNG ማውረድ ይችላሉ።',
    s06ExportEvents: 'የዝግጅት ፋይል አውርድ (JSON)',
    s07Title: 'S07 · የMIT App Inventor ሽግግር',
    s07Subtitle: 'መጀመሪያ የምልክት ፋይልዎን ያስቀምጡ፣ ባለ 3 ደረጃ መመሪያውን ይመልከቱ፣ ከዚያ MIT App Inventorን ለመክፈት ግንኙነትን ያረጋግጡ።',
    s07StartBuilding: 'ወደ መገንቢያ መመሪያ ቀጥል (S08)',
    s07SaveIconComputer: 'ምልክቱን በዚህ ኮምፒውተር ላይ አስቀምጥ',
    s07SavedToDownloadsHint: 'ለMIT App Inventor Media መስቀያ የሚሆን የፋይል ስም በDownloads ውስጥ፦',
    s07IconGuideHeading: 'ምልክትዎን ወደ App Inventor (Screen1.Icon) እንዴት ማስገባት እንደሚቻል',
    s07OpenAppInventor: 'App Inventor ክፈት',
    s07CheckingConnection: 'ከMIT App Inventor ጋር ግንኙነት በመፈተሽ ላይ…',
    s07LaunchReadyNote: 'የግንኙነት ፍተሻው ተሳክቷል። ከታች ባለው አገናኝ App Inventorን ይክፈቱ እና መከፈቱን ያረጋግጡ።',
    s07ConfirmOpened: 'አረጋግጥ፡ App Inventor ተከፍቷል — ግንባታ ጀምር (S08)',
    s07ReportFailed: 'ገጹ አልተከፈተም / ተዘግቷል — ያለ ኢንተርኔት መመሪያ ተጠቀም',
    s07OfflineUnreachableTitle: 'MIT App Inventor አሁን ሊገኝ አልቻለም',
    s07OfflineUnreachableBody: 'ችግር የለም — ምልክትዎ በዚህ ኮምፒውተር ላይ ተቀምጧል። ያለ ኢንተርኔት የሚሰራውን መመሪያ ያውርዱ ወይም ወደ S08 ይቀጥሉ።',
    s07DownloadOfflineKit: 'ያለ ኢንተርኔት መመሪያ አውርድ (HTML)',
    s07ContinueOfflineKit: 'ያለ ኢንተርኔት ወደ መገንቢያ ቀጥል (S08)',
    s08BuildingTitle: 'S08 · የፕሮጀክት መገንቢያ ካርዶች (ከባዶ የሚገነባ)',
    s08BuildingSubtitle: 'Screen1 ለመንደፍ፣ Button.Click ብሎኮችን ለማገናኘት፣ ለመሞከር እና ስህተት ለማረም ካርዶች 1–4ን ይከተሉ።',
    s08ReadyCheck: 'ለአስተባባሪ ማረጋገጫ ዝግጁ ነኝ (S10)',
    s08AiaUnverifiedNotice: 'D005 ማሳሰቢያ፡ የ.aia ፋይል ማስገባት አልተረጋገጠም (UNVERIFIED)። ከታች ባሉት መመሪያዎች ከባዶ ይገንቡ።',
    s08Card1Title: 'ካርድ 1 · Screen1 ንደፍ',
    s08Card2Title: 'ካርድ 2 · Button.Click አዘጋጅ',
    s08Card3Title: 'ካርድ 3 · መተግበሪያውን ሞክር',
    s08Card4Title: 'ካርድ 4 · የስህተት ማረሚያ ፈተና',
    s08ShowDebugHint: 'የማረሚያ ፍንጭ አሳይ',
    s08FacilitatorKeyHeading: 'የአስተባባሪ መልስ እና መመዘኛ (ለመክፈት ይጫኑ)',
    s08ContinueProgress: 'ወደ ትምህርት ሂደት ቀጥል (S09)',
    s09Title: 'S09 · የትምህርት ሂደት ዝርዝር',
    s09Subtitle: 'እስካሁን የጨረሷቸውን ደረጃዎች ምልክት ያድርጉ። ውጤት፣ ደረጃ ወይም የጊዜ ገደብ የለም።',
    s09FacilitatorVisibilityNote: 'አስተባባሪዎ በሚያረጋግጥበት ጊዜ ሊረዳዎ እንዲችል እዚህ ይቀመጣል።',
    s09BackToKit: 'ወደ መገንቢያ ካርዶች ተመለስ (S08)',
    s09ReadyCheck: 'ለአስተባባሪ ማረጋገጫ ዝግጁ ነኝ (S10)',
    s10Title: 'S10 · የአስተባባሪ ማረጋገጫ፣ አማራጭ ማጋራት እና አስተያየት',
    s10Subtitle: 'ከፈለጉ ስለ መተግበሪያዎ ያጋሩ፣ አማራጭ አስተያየት ይስጡ፣ እና ለPIN የተቆለፈ ማረጋገጫ አስተባባሪዎን ይጥሩ። (NEEDS REVIEW)',
    s10PauseTip: 'የአስተባባሪ ማስታወሻ፡ እያንዳንዱን ዝምታ ወይም ማቆም እንደ ግራ መጋባት አይቁጠሩት። (NEEDS REVIEW)',
    s10HelpDesignOpportunity: 'የእርዳታ ጥያቄዎች የዲዛይን ማሻሻያ እድሎችን ያሳያሉ እንጂ የተማሪ ወይም የአስተባባሪ ውድቀት አይደሉም። (NEEDS REVIEW)',
    s10PinGateHeading: 'የአስተባባሪ ማረጋገጫ (በPIN የተቆለፈ)',
    s10PinGateHint: 'የ7ቱን ክህሎቶች ዝርዝር እና የፕሮጀክት መመዘኛ ለመክፈት የአስተባባሪ PIN ያስገቡ። (NEEDS REVIEW)',
    s10UnlockCheckBtn: 'የአስተባባሪ ማረጋገጫ ክፈት',
    s10SkillNotYet: 'ገና አልታየም',
    s10SkillSupport: 'በድጋፍ ታይቷል',
    s10SkillIndependent: 'በራስ ታይቷል',
    s10RubricHeading: 'የፕሮጀክት መመዘኛ (Stage 3 Rubric)',
    s10NoMasteryClaimNote: 'የአንድ ክፍለ ጊዜ ማሳያ ብቻ — ሙሉ ብቃትን አያረጋግጥም። (NEEDS REVIEW)',
    s10RecordHelpBtn: 'የእርዳታ ጥያቄ መዝግብ',
    s10FacilitatorNoteLabel: 'አማራጭ አጭር የአስተባባሪ ማስታወሻ (በዚህ ኮምፒውተር ብቻ)',
    s10FacilitatorNoteWarning: 'የግላዊነት ማሳሰቢያ፡ እውነተኛ የተማሪ ስም አያስገቡ። ይህ ማስታወሻ ወደ ትንታኔ አይላክም። (NEEDS REVIEW)',
    s10TellUsHeading: 'ስለ መተግበሪያዎ ይንገሩን (አማራጭ)',
    s10TellUsSubtitle: 'ከታች ያለውን ማንኛውንም ምቹ መንገድ ይምረጡ ወይም ይዝለሉ። (NEEDS REVIEW)',
    s10NoMediaRecordingNote: 'በካሜራም ሆነ በማይክሮፎን ምንም ነገር አይቀረጽም። (NEEDS REVIEW)',
    s10ExplainShowPrivately: 'በግል አሳይ',
    s10ExplainSayAloud: 'በቃል ተናገር',
    s10ExplainWriteIt: 'ጻፈው',
    s10ExplainWithFacilitator: 'ከአስተባባሪ ጋር መልስ',
    s10ExplainSkip: 'ማብራሪያውን ዝለል',
    s10WriteLocalLabel: 'አጭር የጽሑፍ ማስታወሻ (በዚህ ኮምፒውተር ብቻ ይቀመጣል)',
    s10FeedbackHeading: 'ፈጣን የትምህርት አስተያየት (አማራጭ)',
    s10FeedbackSubtitle: 'ፈተና አይደለም፤ ለመጨረስ ግዴታ አይደለም። (NEEDS REVIEW)',
    s10FeedbackSkip: 'አስተያየቱን ዝለል',
    s10FeedbackSave: 'አስተያየት አስቀምጥ',
    s10SkipAllComplete: 'ቀሪዎችን ዝለል እና ትምህርቱን ጨርስ',
    s10CompleteLesson: 'ማረጋገጫውን አስቀምጥ እና ትምህርቱን ጨርስ',
    completedTitle: 'የትምህርት ክፍለ ጊዜ ተጠናቋል',
    completedSubtitle: 'የመቀመጫ ክፍለ ጊዜዎ በዚህ ኮምፒውተር ላይ ተቀምጧል። የእርዳታ ጥያቄዎች የዲዛይን ማሻሻያ እድሎችን ያሳያሉ እንጂ ውድቀት አይደሉም። (NEEDS REVIEW)',
    facilitatorTitle: 'የአስተባባሪ ሁነታ (በPIN የተቆለፈ)',
    facilitatorSubtitle: 'የክፍል ዝርዝር ያዘጋጁ፣ አጠቃላይ ሁኔታን ይመልከቱ፣ ክፍለ ጊዜን ዳግም ያስጀምሩ።',
    facilitatorPinLabel: 'የአስተባባሪ PIN ያስገቡ',
    facilitatorUnlock: 'የአስተባባሪ ሁነታን ክፈት',
    facilitatorSetupLocalPin: 'የአካባቢ PIN ያዘጋጁ',
    facilitatorWrongPin: 'የተሳሳተ PIN። እባክዎ እንደገና ይሞክሩ።',
    facilitatorAggregateHeading: 'አጠቃላይ የክፍለ ጊዜ ሁኔታ',
    facilitatorRosterHeading: 'የክፍል ዝርዝር ማዘጋጃ',
    facilitatorResetSession: 'ክፍለ ጊዜን ዳግም አስጀምር',
    stepLabels: ['መለያ', 'ተልዕኮ', 'ፕሮጀክቶች', 'ማረጋገጫ', 'ምልክት', 'እይታ', 'ሽግግር', 'ግንባታ', 'ማረጋገጫ'],
  },
};

export function translate<K extends keyof Dictionary>(language: Language, key: K): Dictionary[K] {
  const entry = translations[language]?.[key];
  if (entry === undefined || entry === null || (typeof entry === 'string' && entry.trim() === '')) {
    return translations.en[key];
  }
  return entry;
}

export const introBeats = [
  {
    id: 1,
    question: { en: 'What are we building?', am: 'ምን እንገነባለን?' },
    caption: {
      en: 'Welcome, App Creator! Today you will paint your own app icon and build a real working button app.',
      am: 'እንኳን ደህና መጡ የመተግበሪያ ፈጣሪ! ዛሬ የራስዎን ምልክት ነድፈው የሚሰራ የስልክ መተግበሪያ ይገነባሉ።',
    },
  },
  {
    id: 2,
    question: { en: 'Why does this matter?', am: 'ለምን አስፈለገ?' },
    caption: {
      en: 'Great apps solve everyday problems in Addis Ababa: homework, pocket money, chores, or bus and market totals.',
      am: 'ጥሩ መተግበሪያዎች የዕለት ተዕለት ችግሮችን ይፈታሉ፦ የቤት ስራ፣ የኪስ ገንዘብ፣ የቤት ስራ ውጤት ወይም የገበያ ድምር።',
    },
  },
  {
    id: 3,
    question: { en: 'What do I do next?', am: 'ቀጥዬ ምን ላድርግ?' },
    caption: {
      en: 'Step 1: Pick one of four apps. Step 2: Paint your 16×16 icon. Step 3: Wire Button.Click in App Inventor.',
      am: 'ደረጃ 1፦ አንድ መተግበሪያ ይምረጡ። ደረጃ 2፦ ምልክትዎን ይሳሉ። ደረጃ 3፦ በApp Inventor አዝራሩን ያገናኙ።',
    },
  },
] as const;
