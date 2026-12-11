import type { ProjectId } from '../design/tokens';
import { projectCatalog, type Language } from '../i18n/translations';

export function getPredictableIconFilename(projectId: ProjectId, size: 128 | 96 = 128): string {
  return `gursha-${projectId.toLowerCase()}-icon-${size}.png`;
}

export interface ProjectComponentRow {
  type: string;
  name: string;
  propertyNote: Record<Language, string>;
}

export interface ProjectBuildKit {
  id: ProjectId;
  blankProjectName: string;
  aiaStatusNote: Record<Language, string>;
  card1ScreenSteps: Record<Language, string[]>;
  componentsTable: ProjectComponentRow[];
  card2BlockSteps: Record<Language, string[]>;
  blocksPseudocode: string;
  card3TestScenarios: Record<Language, string[]>;
  card4DebugChallenge: {
    symptom: Record<Language, string>;
    hint: Record<Language, string>;
    answerKey: Record<Language, string>;
  };
  facilitatorRubric: {
    level1: string;
    level2: string;
    level3: string;
  };
}

export const ICON_IMPORT_STEPS: Array<{
  stepNumber: number;
  title: Record<Language, string>;
  detail: Record<Language, string>;
  unverifiedTag: boolean;
}> = [
  {
    stepNumber: 1,
    title: {
      en: 'Start a new blank project',
      am: 'አዲስ ባዶ ፕሮጀክት ይጀምሩ (NEEDS REVIEW)',
    },
    detail: {
      en: 'In MIT App Inventor click Projects > Start new project. Use the project code name only (never enter your real name).',
      am: 'በMIT App Inventor ውስጥ Projects > Start new project ይጫኑ። የፕሮጀክቱን ኮድ ብቻ ይጠቀሙ (ስምዎን አያስገቡ)።',
    },
    unverifiedTag: true,
  },
  {
    stepNumber: 2,
    title: {
      en: 'Upload PNG in Media pane',
      am: 'PNG ምልክቱን በMedia ውስጥ ይስቀሉ (NEEDS REVIEW)',
    },
    detail: {
      en: 'Look at the bottom-right Media panel, click Upload File..., pick Downloads/gursha-p0X-icon-128.png, and click OK.',
      am: 'ከታች በስተቀኝ Media > Upload File... በመጫን ከDownloads ውስጥ የPNG ምልክትዎን ይምረጡ።',
    },
    unverifiedTag: true,
  },
  {
    stepNumber: 3,
    title: {
      en: 'Attach to Screen1.Icon & ImageIcon',
      am: 'ለScreen1.Icon እና ImageIcon ያያይዙ (NEEDS REVIEW)',
    },
    detail: {
      en: 'Click Screen1 > Properties > Icon and pick your PNG. Also drag an Image (48×48) onto Screen1 so your pixel art stays visible on screen.',
      am: 'Screen1 > Properties > Icon ላይ PNG ይምረጡ፤ እንዲሁም ምልክቱ በማያ ገጹ እንዲታይ Image (48×48) ይጨምሩ።',
    },
    unverifiedTag: true,
  },
];

export const PROJECT_KITS: Record<ProjectId, ProjectBuildKit> = {
  P01: {
    id: 'P01',
    blankProjectName: 'P01_Homework_Checker',
    aiaStatusNote: {
      en: 'UNVERIFIED starter .aia import on school PCs (D005 OPEN). Follow the exact from-blank build cards below.',
      am: 'የ.aia ፋይል ማስገባት በትምህርት ቤት ኮምፒውተሮች አልተረጋገጠም (UNVERIFIED)። ከባዶ መገንቢያ መመሪያውን ይከተሉ።',
    },
    card1ScreenSteps: {
      en: [
        'Create blank project P01_Homework_Checker and upload gursha-p01-icon-128.png to Media.',
        'Drag ImageIcon (48×48), LabelTitle, TextBoxSubject, TextBoxDue, ButtonAdd, ButtonClear, LabelStatus, and LabelHomeworkList onto Screen1.',
        'Set ButtonAdd Text to "Add Homework" and LabelStatus Text to "Ready! Add your first homework.".',
      ],
      am: [
        'P01_Homework_Checker ባዶ ፕሮጀክት ይፍጠሩ እና gursha-p01-icon-128.png በMedia ውስጥ ይስቀሉ።',
        'ImageIcon, LabelTitle, TextBoxSubject, TextBoxDue, ButtonAdd, ButtonClear, LabelStatus, LabelHomeworkList ወደ Screen1 ይውሰዱ።',
      ],
    },
    componentsTable: [
      { type: 'Image', name: 'ImageIcon', propertyNote: { en: '48×48px, Picture: your PNG', am: '48×48px, PNG ምልክት' } },
      { type: 'TextBox', name: 'TextBoxSubject', propertyNote: { en: 'Hint: "Subject (e.g. Science)"', am: 'ፍንጭ: "ትምህርት"' } },
      { type: 'TextBox', name: 'TextBoxDue', propertyNote: { en: 'Hint: "Due day (e.g. Friday)"', am: 'ፍንጭ: "የመጨረሻ ቀን"' } },
      { type: 'Button', name: 'ButtonAdd', propertyNote: { en: 'Text: "Add Homework"', am: 'ጽሑፍ: "የቤት ስራ ጨምር"' } },
      { type: 'Button', name: 'ButtonClear', propertyNote: { en: 'Text: "Clear Done"', am: 'ጽሑፍ: "አጽዳ"' } },
      { type: 'Label', name: 'LabelStatus', propertyNote: { en: 'Shows saved or warning feedback', am: 'የማረጋገጫ መልዕክት' } },
      { type: 'Label', name: 'LabelHomeworkList', propertyNote: { en: 'Text starts empty ""', am: 'የቤት ስራ ዝርዝር' } },
    ],
    card2BlockSteps: {
      en: [
        'Create initialize global homeworkList to "".',
        'In when ButtonAdd.Click do: check if not(is empty?(TextBoxSubject.Text)).',
        'Inside then: join(get global homeworkList, "\\n• ", TextBoxSubject.Text, " — Due: ", TextBoxDue.Text) and set LabelHomeworkList.Text.',
        'Update LabelStatus.Text, clear both TextBoxes, and wire ButtonClear.Click to reset homeworkList.',
      ],
      am: [
        'global homeworkList ወደ "" ይፍጠሩ።',
        'when ButtonAdd.Click do ውስጥ ባዶ አለመሆኑን አረጋግጠው ነባሩን ዝርዝር ከአዲሱ ጋር በjoin ያገናኙ።',
      ],
    },
    blocksPseudocode: `initialize global homeworkList to ""

when ButtonAdd.Click do
  if not( is empty?(TextBoxSubject.Text) ) then
    set global homeworkList to join(get global homeworkList, "\\n• ", TextBoxSubject.Text, " — Due: ", TextBoxDue.Text)
    set LabelHomeworkList.Text to get global homeworkList
    set LabelStatus.Text to join("Saved: ", TextBoxSubject.Text)
    set TextBoxSubject.Text to ""
    set TextBoxDue.Text to ""
  else
    set LabelStatus.Text to "Please type a subject first!"`,
    card3TestScenarios: {
      en: [
        'Tap Add Homework while empty -> shows "Please type a subject first!" cleanly.',
        'Add "Math Ex 4" + "Monday", then "Biology Lab" + "Wednesday" -> BOTH stay visible on separate lines.',
      ],
      am: [
        'ባዶ ሳለ ሲነካ "Please type a subject first!" መታየቱን ያረጋግጡ።',
        'ሁለት የተለያዩ የቤት ስራዎችን ሲያስገቡ ሁለቱም ሳይጠፉ በዝርዝሩ መታየታቸውን ያረጋግጡ።',
      ],
    },
    card4DebugChallenge: {
      symptom: {
        en: 'Adding a second subject erases the first assignment from the screen!',
        am: 'ሁለተኛ ትምህርት ሲጨመር የመጀመሪያው ከማያ ገጹ ይጠፋል!',
      },
      hint: {
        en: 'Check your join block: is get global homeworkList connected as the very first socket before the new subject?',
        am: 'በjoin ብሎክ መጀመሪያ ላይ get global homeworkList መገናኘቱን ያረጋግጡ።',
      },
      answerKey: {
        en: 'Students often wire LabelHomeworkList.Text directly to TextBoxSubject.Text. Fix by joining get global homeworkList + "\\n• " + new fields.',
        am: 'ቀጥታ TextBoxSubject.Text ማገናኘት የቀደመውን ያጠፋል፤ get global homeworkList ቀድሞ በjoin መገናኘት አለበት።',
      },
    },
    facilitatorRubric: {
      level1: 'Placed inputs + ButtonAdd + Label and wired a click response.',
      level2: 'Joined TextBoxSubject + TextBoxDue into LabelHomeworkList.',
      level3: 'Appends multiple assignments without overwriting and handles empty input cleanly.',
    },
  },
  P02: {
    id: 'P02',
    blankProjectName: 'P02_Pocket_Money',
    aiaStatusNote: {
      en: 'UNVERIFIED starter .aia import on school PCs (D005 OPEN). Follow the exact from-blank build cards below.',
      am: 'የ.aia ፋይል ማስገባት በትምህርት ቤት ኮምፒውተሮች አልተረጋገጠም (UNVERIFIED)። ከባዶ መገንቢያ መመሪያውን ይከተሉ።',
    },
    card1ScreenSteps: {
      en: [
        'Create blank project P02_Pocket_Money and upload gursha-p02-icon-128.png to Media.',
        'Drag ImageIcon (48×48), LabelTitle, LabelBalance ("0 Birr"), TextBoxAmount (tick NumbersOnly!), ButtonAddMoney, ButtonSpendMoney, and LabelStatus.',
      ],
      am: [
        'P02_Pocket_Money ባዶ ፕሮጀክት ይፍጠሩ እና gursha-p02-icon-128.png ይስቀሉ።',
        'TextBoxAmount ላይ NumbersOnly መመረጡን እርግጠኛ ይሁኑ እና ቁልፎቹን ያስቀምጡ።',
      ],
    },
    componentsTable: [
      { type: 'Image', name: 'ImageIcon', propertyNote: { en: '48×48px, Picture: your PNG', am: '48×48px, PNG ምልክት' } },
      { type: 'Label', name: 'LabelBalance', propertyNote: { en: 'Text: "0 Birr", Bold, Size 28', am: 'ጽሑፍ: "0 Birr"' } },
      { type: 'TextBox', name: 'TextBoxAmount', propertyNote: { en: 'NumbersOnly: checked', am: 'NumbersOnly: ትክክል' } },
      { type: 'Button', name: 'ButtonAddMoney', propertyNote: { en: 'Text: "+ Add Birr"', am: 'ጽሑፍ: "+ ብር ጨምር"' } },
      { type: 'Button', name: 'ButtonSpendMoney', propertyNote: { en: 'Text: "- Spend Birr"', am: 'ጽሑፍ: "- ብር ቀንስ"' } },
      { type: 'Label', name: 'LabelStatus', propertyNote: { en: 'Validation & confirmation text', am: 'የሁኔታ መልዕክት' } },
    ],
    card2BlockSteps: {
      en: [
        'Create initialize global totalBirr to 0.',
        'In when ButtonAddMoney.Click do: guard with if is number?(TextBoxAmount.Text).',
        'Add TextBoxAmount.Text to get global totalBirr, then set LabelBalance.Text to join(get global totalBirr, " Birr").',
        'In else: set LabelStatus.Text to "Type a number first (e.g. 20).". Wire ButtonSpendMoney.Click to subtract safely.',
      ],
      am: [
        'global totalBirr ወደ 0 ይፍጠሩ።',
        'is number?(TextBoxAmount.Text) ከሆነ ወደ totalBirr ደምረው LabelBalance ያዘምኑ።',
      ],
    },
    blocksPseudocode: `initialize global totalBirr to 0

when ButtonAddMoney.Click do
  if is number?(TextBoxAmount.Text) then
    set global totalBirr to (get global totalBirr + TextBoxAmount.Text)
    set LabelBalance.Text to join(get global totalBirr, " Birr")
    set LabelStatus.Text to join("Added ", TextBoxAmount.Text, " Birr!")
    set TextBoxAmount.Text to ""
  else
    set LabelStatus.Text to "Type a number first (e.g. 20)."`,
    card3TestScenarios: {
      en: [
        'Tap + Add Birr while empty -> friendly warning, ZERO App Inventor math crash.',
        'Add 50 Birr -> shows "50 Birr". Add 25 Birr -> updates to "75 Birr". Spend 30 -> "45 Birr".',
      ],
      am: [
        'ባዶ ሳለ ሲነካ ስህተት ሳያመጣ ማስጠንቀቂያ ማሳየቱን ያረጋግጡ።',
        '50 ሲጨምሩ "50 Birr" ከዚያ 25 ሲጨምሩ "75 Birr" መሆኑን ይሞክሩ።',
      ],
    },
    card4DebugChallenge: {
      symptom: {
        en: 'Tapping + Add Birr on an empty box crashes with: "The operation + cannot accept the arguments: [0], []"!',
        am: 'ሳጥኑ ባዶ ሆኖ ሲነካ የApp Inventor "+" ስህተት ያሳያል!',
      },
      hint: {
        en: 'An empty TextBox equals "" (text), not 0! Put if is number?(TextBoxAmount.Text) around your + block.',
        am: 'ባዶ ሳጥን ቁጥር አይደለም! ከ+ ብሎክ በፊት is number? ያስገቡ።',
      },
      answerKey: {
        en: 'Keep NumbersOnly enabled in Designer AND guard arithmetic with if is number?(TextBoxAmount.Text).',
        am: 'NumbersOnly እና if is number? ጥበቃ ሁለቱም ያስፈልጋሉ።',
      },
    },
    facilitatorRubric: {
      level1: 'Placed numeric TextBox, ButtonAddMoney, and LabelBalance with click response.',
      level2: 'Accumulates 50 + 25 = 75 Birr correctly.',
      level3: 'Prevents empty-box crash with is number? guard (and handles spend cleanly).',
    },
  },
  P03: {
    id: 'P03',
    blankProjectName: 'P03_Chore_Stars',
    aiaStatusNote: {
      en: 'UNVERIFIED starter .aia import on school PCs (D005 OPEN). Follow the exact from-blank build cards below.',
      am: 'የ.aia ፋይል ማስገባት በትምህርት ቤት ኮምፒውተሮች አልተረጋገጠም (UNVERIFIED)። ከባዶ መገንቢያ መመሪያውን ይከተሉ።',
    },
    card1ScreenSteps: {
      en: [
        'Create blank project P03_Chore_Stars and upload gursha-p03-icon-128.png to Media.',
        'Drag ImageIcon (48×48), LabelTitle, TextBoxChore, LabelStarSymbols ("☆"), LabelStarCount ("Stars earned: 0"), ButtonEarnStar, ButtonResetDay, LabelMessage.',
      ],
      am: [
        'P03_Chore_Stars ባዶ ፕሮጀክት ይፍጠሩ እና gursha-p03-icon-128.png ይስቀሉ።',
        'ImageIcon, LabelTitle, TextBoxChore, LabelStarSymbols, LabelStarCount, ButtonEarnStar, ButtonResetDay, LabelMessage ያስቀምጡ።',
      ],
    },
    componentsTable: [
      { type: 'Image', name: 'ImageIcon', propertyNote: { en: '48×48px, Picture: your PNG', am: '48×48px, PNG ምልክት' } },
      { type: 'TextBox', name: 'TextBoxChore', propertyNote: { en: 'Hint: "Chore finished (optional)"', am: 'ፍንጭ: "የሰሩት ስራ"' } },
      { type: 'Label', name: 'LabelStarSymbols', propertyNote: { en: 'Text: "☆", Size: 26', am: 'ጽሑፍ: "☆"' } },
      { type: 'Label', name: 'LabelStarCount', propertyNote: { en: 'Text: "Stars earned: 0"', am: 'ጽሑፍ: "Stars earned: 0"' } },
      { type: 'Button', name: 'ButtonEarnStar', propertyNote: { en: 'Text: "I Did a Chore! (+1 ★)"', am: 'ጽሑፍ: "ስራ ሰርቻለሁ! (+1 ★)"' } },
      { type: 'Button', name: 'ButtonResetDay', propertyNote: { en: 'Text: "Start New Day"', am: 'ጽሑፍ: "አዲስ ቀን ጀምር"' } },
      { type: 'Label', name: 'LabelMessage', propertyNote: { en: 'Encouragement output', am: 'የማበረታቻ መልዕክት' } },
    ],
    card2BlockSteps: {
      en: [
        'Create initialize global starCount to 0 and initialize global starsText to "".',
        'In when ButtonEarnStar.Click do: set global starCount to (get global starCount + 1).',
        'Join "★ " onto get global starsText and update LabelStarSymbols + LabelStarCount.',
        'Add if (get global starCount >= 5) -> milestone message "5+ Stars! Amazing helper!". Wire ButtonResetDay to zero.',
      ],
      am: [
        'starCount = 0 እና starsText = "" ይፍጠሩ።',
        'ቁልፉ ሲጫን starCount ላይ +1 ይጨምሩ፣ "★ " ይቀጥሉ፣ እና 5 ሲደርስ መልዕክቱን ይቀይሩ።',
      ],
    },
    blocksPseudocode: `initialize global starCount to 0
initialize global starsText to ""

when ButtonEarnStar.Click do
  set global starCount to (get global starCount + 1)
  set global starsText to join(get global starsText, "★ ")
  set LabelStarSymbols.Text to get global starsText
  set LabelStarCount.Text to join("Stars earned: ", get global starCount)
  if get global starCount >= 5 then
    set LabelMessage.Text to "5+ Stars! Amazing helper!"
  else
    set LabelMessage.Text to "Nice work! Star earned!"`,
    card3TestScenarios: {
      en: [
        'Tap once -> count is 1, LabelStarSymbols shows "★ ".',
        'Tap 4 more times -> count hits 5, five stars visible, milestone message appears.',
        'Tap Start New Day -> resets cleanly back to 0.',
      ],
      am: [
        'አንድ ጊዜ ሲነካ 1 ኮከብ ("★ ") መታየቱን ያረጋግጡ።',
        '5 ጊዜ ሲነካ 5 ኮከቦች እና "5+ Stars!" መልዕክት መታየቱን ይሞክሩ።',
      ],
    },
    card4DebugChallenge: {
      symptom: {
        en: 'Every tap on ButtonEarnStar keeps the counter stuck at "Stars earned: 1"!',
        am: 'ቁልፉን ብዙ ጊዜ ሲጫኑ ቆጣሪው 1 ላይ ብቻ ይቆማል!',
      },
      hint: {
        en: 'Check what number is plugged into the left side of (+ 1). Is it constant 0 or get global starCount?',
        am: 'ከ+1 በስተግራ ቋሚ 0 ሳይሆን get global starCount መሆኑን ያረጋግጡ።',
      },
      answerKey: {
        en: 'Replace constant 0 with get global starCount so each tap reads the updated global counter.',
        am: 'ቋሚ 0ን በget global starCount መተካት።',
      },
    },
    facilitatorRubric: {
      level1: 'Placed ButtonEarnStar + star labels with click text update.',
      level2: 'Increments starCount and grows ★ row accurately beyond 1.',
      level3: 'Milestone (>= 5) condition + reset work cleanly; counter never stuck at 1.',
    },
  },
  P04: {
    id: 'P04',
    blankProjectName: 'P04_Fare_Shopping_Total',
    aiaStatusNote: {
      en: 'UNVERIFIED starter .aia import on school PCs (D005 OPEN). Follow the exact from-blank build cards below.',
      am: 'የ.aia ፋይል ማስገባት በትምህርት ቤት ኮምፒውተሮች አልተረጋገጠም (UNVERIFIED)። ከባዶ መገንቢያ መመሪያውን ይከተሉ።',
    },
    card1ScreenSteps: {
      en: [
        'Create blank project P04_Fare_Shopping_Total and upload gursha-p04-icon-128.png to Media.',
        'Drag ImageIcon (48×48), LabelTitle, TextBoxItem, TextBoxPrice (NumbersOnly!), TextBoxQty (NumbersOnly!), ButtonCalculateAdd, ButtonClearReceipt, LabelLastLine, LabelReceipt, LabelGrandTotal ("Grand Total: 0 Birr").',
      ],
      am: [
        'P04_Fare_Shopping_Total ባዶ ፕሮጀክት ይፍጠሩ እና gursha-p04-icon-128.png ይስቀሉ።',
        'TextBoxPrice እና TextBoxQty ላይ NumbersOnly መመረጡን ያረጋግጡ።',
      ],
    },
    componentsTable: [
      { type: 'Image', name: 'ImageIcon', propertyNote: { en: '48×48px, Picture: your PNG', am: '48×48px, PNG ምልክት' } },
      { type: 'TextBox', name: 'TextBoxItem', propertyNote: { en: 'Hint: "Item or taxi (e.g. Notebook)"', am: 'ፍንጭ: "እቃ ወይም ታክሲ"' } },
      { type: 'TextBox', name: 'TextBoxPrice', propertyNote: { en: 'NumbersOnly: checked', am: 'NumbersOnly: ትክክል' } },
      { type: 'TextBox', name: 'TextBoxQty', propertyNote: { en: 'NumbersOnly: checked', am: 'NumbersOnly: ትክክል' } },
      { type: 'Button', name: 'ButtonCalculateAdd', propertyNote: { en: 'Text: "Add to Total"', am: 'ጽሑፍ: "ወደ ድምር ጨምር"' } },
      { type: 'Label', name: 'LabelReceipt', propertyNote: { en: 'Line-by-line items', am: 'የግብይት ዝርዝር' } },
      { type: 'Label', name: 'LabelGrandTotal', propertyNote: { en: 'Text: "Grand Total: 0 Birr"', am: 'ጠቅላላ ድምር' } },
    ],
    card2BlockSteps: {
      en: [
        'Create initialize global grandTotal to 0, initialize global lineCost to 0, and initialize global receiptText to "".',
        'In when ButtonCalculateAdd.Click do: guard with and(is number?(TextBoxPrice.Text), is number?(TextBoxQty.Text)).',
        'Multiply lineCost = TextBoxPrice.Text * TextBoxQty.Text, add lineCost to grandTotal, append to receiptText, and update labels.',
      ],
      am: [
        'grandTotal = 0, lineCost = 0, receiptText = "" ይፍጠሩ።',
        'Price * Qty በማባዛት (በ* እንጂ በ+ አይደለም) ወደ grandTotal ይደምሩ።',
      ],
    },
    blocksPseudocode: `initialize global grandTotal to 0
initialize global lineCost to 0
initialize global receiptText to ""

when ButtonCalculateAdd.Click do
  if and( is number?(TextBoxPrice.Text), is number?(TextBoxQty.Text) ) then
    set global lineCost to (TextBoxPrice.Text * TextBoxQty.Text)
    set global grandTotal to (get global grandTotal + get global lineCost)
    set global receiptText to join(get global receiptText, "\\n", TextBoxItem.Text, " = ", get global lineCost, " Birr")
    set LabelReceipt.Text to get global receiptText
    set LabelGrandTotal.Text to join("Grand Total: ", get global grandTotal, " Birr")
    set LabelLastLine.Text to join("Added ", get global lineCost, " Birr!")
  else
    set LabelLastLine.Text to "Enter both price and quantity!"`,
    card3TestScenarios: {
      en: [
        'Leave Qty empty and tap Add to Total -> friendly message "Enter both price and quantity!" without crash.',
        'Taxi 15 × 2 -> 30 Birr; then Bread 20 × 3 -> receipt updates and Grand Total reaches 90 Birr.',
      ],
      am: [
        'ብዛት ባዶ ሲሆን ስህተት ሳያመጣ ማስጠንቀቂያ ማሳየቱን ያረጋግጡ።',
        '15 × 2 = 30 እና 20 × 3 = 60 ተደምረው ጠቅላላው 90 Birr መሆኑን ይሞክሩ።',
      ],
    },
    card4DebugChallenge: {
      symptom: {
        en: 'Buying 3 loaves of bread at 20 Birr each computes "23 Birr" instead of "60 Birr"!',
        am: 'በ20 ብር 3 ዳቦ ሲገባ ከ60 ብር ይልቅ "23 Birr" ያሳያል!',
      },
      hint: {
        en: '20 + 3 equals 23! Check your lineCost block: swap + (add) for * (multiply).',
        am: '20 + 3 = 23 ነው! ለlineCost + ሳይሆን * (ማባዛት) መጠቀሙን ያረጋግጡ።',
      },
      answerKey: {
        en: 'Students often drag + instead of * for lineCost. Use * for Price × Qty and + for accumulating grandTotal.',
        am: 'ለlineCost * (ማባዛት) እና ለgrandTotal + (መደመር) መጠቀም አለበት።',
      },
    },
    facilitatorRubric: {
      level1: 'Placed Price/Qty inputs, button, and output labels cleanly.',
      level2: 'Multiplies Price * Qty accurately for a single item (15 * 2 = 30).',
      level3: 'Accumulates 2+ items (30 + 60 = 90), guards empty fields, and catches + vs * bug.',
    },
  },
};

export interface S09ProgressItemSpec {
  id: string;
  label: Record<Language, string>;
}

export const S09_PROGRESS_ITEMS: ReadonlyArray<S09ProgressItemSpec> = [
  {
    id: 'picked_project',
    label: {
      en: 'Picked my Grade 7 project idea and reviewed its Button.Click goal',
      am: 'የ7ኛ ክፍል ፕሮጀክቴን መርጫለሁ እና የButton.Click ግቡን አይቻለሁ (NEEDS REVIEW)',
    },
  },
  {
    id: 'icon_saved',
    label: {
      en: 'Painted my 16×16 app icon and saved the PNG file to this computer',
      am: '16×16 የመተግበሪያ ምልክቴን ስዬ PNG ፋይሉን አስቀምጫለሁ (NEEDS REVIEW)',
    },
  },
  {
    id: 'app_inventor_opened',
    label: {
      en: 'Opened MIT App Inventor (or used the offline Task Cards fallback)',
      am: 'MIT App Inventorን ከፍቻለሁ (ወይም ያለ ኢንተርኔት የሚሰራ መመሪያ ተጠቅሜያለሁ) (NEEDS REVIEW)',
    },
  },
  {
    id: 'screen_designed',
    label: {
      en: 'Created blank Screen1 layout, placed components, and uploaded my icon',
      am: 'ባዶ Screen1 ገንብቼ ክፍሎቹን አስቀምጫለሁ እና ምልክቴን ሰቅያለሁ (NEEDS REVIEW)',
    },
  },
  {
    id: 'button_click_tested',
    label: {
      en: 'Programmed when Button.Click do blocks and tested sample inputs',
      am: 'የButton.Click ብሎኮችን ገንብቼ በናሙና ሙከራ አረጋግጫለሁ (NEEDS REVIEW)',
    },
  },
  {
    id: 'debug_checked',
    label: {
      en: 'Checked the debugging challenge and ready to show my facilitator',
      am: 'የስህተት ማረሚያ ጥያቄውን ፈትሼ ለአስተባባሪ ለማሳየት ዝግጁ ነኝ (NEEDS REVIEW)',
    },
  },
];

export interface ObservableSkillSpec {
  id: string;
  number: number;
  title: Record<Language, string>;
  verifyPrompt: Record<Language, string>;
  milestoneEvent?: 'component_placed' | 'event_configured' | 'test_completed' | 'error_corrected';
}

export const SEVEN_OBSERVABLE_SKILLS: ReadonlyArray<ObservableSkillSpec> = [
  {
    id: 'skill_1',
    number: 1,
    title: {
      en: '1. Identify the problem',
      am: '1. ችግሩን መለየት (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'States what everyday task their chosen project solves in their own words.',
      am: 'የመረጡት መተግበሪያ የሚፈታውን የዕለት ተዕለት ችግር በራሳቸው ቃል ይገልጻሉ።',
    },
  },
  {
    id: 'skill_2',
    number: 2,
    title: {
      en: '2. Explain what the app should do',
      am: '2. መተግበሪያው ምን ማድረግ እንዳለበት መግለጽ (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Describes input -> button tap -> expected screen change in English or Amharic.',
      am: 'ግብዓት -> የአዝራር መጫን -> የማያ ገጽ ውጤትን በአማርኛ ወይም በእንግሊዝኛ ይገልጻሉ።',
    },
  },
  {
    id: 'skill_3',
    number: 3,
    title: {
      en: '3. Identify interface components',
      am: '3. የበይነገጽ ክፍሎችን መለየት (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Points to and names at least 2 UI parts (Label, Button, TextBox, or Image).',
      am: 'ቢያንስ 2 ክፍሎችን (Label, Button, TextBox ወይም Image) ይጠቁማሉ እና ይሰይማሉ።',
    },
  },
  {
    id: 'skill_4',
    number: 4,
    title: {
      en: '4. Place & configure a component',
      am: '4. ክፍሎችን ማስቀመጥ እና ማዋቀር (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Designer has required inputs, Button text, and uploaded PNG icon in Screen1 / ImageIcon.',
      am: 'በDesigner ውስጥ አስፈላጊ ክፍሎች፣ የአዝራር ጽሑፍ እና PNG ምልክት መግባቱን ያረጋግጡ።',
    },
    milestoneEvent: 'component_placed',
  },
  {
    id: 'skill_5',
    number: 5,
    title: {
      en: '5. Connect action to response (Button.Click)',
      am: '5. Button.Click ምላሽን ማገናኘት (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Shows which when Button.Click do block runs and which Label updates.',
      am: 'Button.Click ሲነካ የትኛው ብሎክ እንደሚሰራ እና የትኛው Label እንደሚቀየር ያሳያሉ።',
    },
    milestoneEvent: 'event_configured',
  },
  {
    id: 'skill_6',
    number: 6,
    title: {
      en: '6. Test the result',
      am: '6. ውጤቱን መሞከር (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Runs a realistic sample input and checks that the output label updates cleanly.',
      am: 'በናሙና ግብዓት ሞክረው የማያ ገጹ ውጤት በትክክል መቀየሩን ያሳያሉ።',
    },
    milestoneEvent: 'test_completed',
  },
  {
    id: 'skill_7',
    number: 7,
    title: {
      en: '7. Identify and correct an error',
      am: '7. ስህተትን መለየት እና ማረም (NEEDS REVIEW)',
    },
    verifyPrompt: {
      en: 'Explains or fixes the project starter bug (or an emergent input/block mistake).',
      am: 'የፕሮጀክቱን መነሻ ስህተት ወይም የራሳቸውን ስህተት እንዴት እንዳረሙ ያሳያሉ።',
    },
    milestoneEvent: 'error_corrected',
  },
];

export interface ExperienceFeedbackItem {
  id: 'understood_what_to_do' | 'know_what_next' | 'needed_more_help' | 'comfortable_sharing' | 'pace_worked';
  prompt: Record<Language, string>;
}

export const EXPERIENCE_FEEDBACK_ITEMS: ReadonlyArray<ExperienceFeedbackItem> = [
  {
    id: 'understood_what_to_do',
    prompt: {
      en: 'I understood what to do',
      am: 'ምን ማድረግ እንዳለብኝ ገብቶኛል (NEEDS REVIEW)',
    },
  },
  {
    id: 'know_what_next',
    prompt: {
      en: 'I know what to do next',
      am: 'ቀጥዬ ምን ማድረግ እንዳለብኝ አውቃለሁ (NEEDS REVIEW)',
    },
  },
  {
    id: 'needed_more_help',
    prompt: {
      en: 'I needed more help',
      am: 'ተጨማሪ እርዳታ ያስፈልገኝ ነበር (NEEDS REVIEW)',
    },
  },
  {
    id: 'comfortable_sharing',
    prompt: {
      en: 'I felt comfortable choosing how to share (or skip)',
      am: 'እንዴት እንደምገልጽ መምረጥ (ወይም መዝለል) ምቾት ሰጥቶኛል (NEEDS REVIEW)',
    },
  },
  {
    id: 'pace_worked',
    prompt: {
      en: 'The lesson pace worked well for me',
      am: 'የትምህርቱ ፍጥነት ለእኔ ተስማሚ ነበር (NEEDS REVIEW)',
    },
  },
];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates a completely self-contained, zero-CDN, print-ready offline HTML kit bundle
 * so students and facilitators can continue if school internet fails mid-lesson.
 */
export function generateOfflineTaskCardsHtml(focusProject?: ProjectId): string {
  const orderedIds: ProjectId[] = focusProject
    ? [focusProject, ...(['P01', 'P02', 'P03', 'P04'] as ProjectId[]).filter((id) => id !== focusProject)]
    : ['P01', 'P02', 'P03', 'P04'];

  const sections = orderedIds
    .map((pid) => {
      const cat = projectCatalog[pid];
      const kit = PROJECT_KITS[pid];
      const iconFile = getPredictableIconFilename(pid, 128);
      return `
      <article class="kit-card">
        <header class="kit-header">
          <p class="eyebrow">${escapeHtml(pid)} · From-Blank Project Kit (${escapeHtml(kit.blankProjectName)})</p>
          <h2>${escapeHtml(cat.title.en)} / ${escapeHtml(cat.title.am)}</h2>
          <p class="notice">${escapeHtml(kit.aiaStatusNote.en)}</p>
          <p class="filename">Saved Icon File: <code>Downloads/${escapeHtml(iconFile)}</code></p>
        </header>
        <div class="grid">
          <section>
            <h3>Card 1 — Screen1 Layout (From Blank)</h3>
            <ol>${kit.card1ScreenSteps.en.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
            <h4>Components</h4>
            <ul>${kit.componentsTable
              .map((c) => `<li><code>${escapeHtml(c.name)}</code> (${escapeHtml(c.type)}): ${escapeHtml(c.propertyNote.en)}</li>`)
              .join('')}</ul>
          </section>
          <section>
            <h3>Card 2 — Program Button.Click</h3>
            <ol>${kit.card2BlockSteps.en.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
            <pre>${escapeHtml(kit.blocksPseudocode)}</pre>
          </section>
        </div>
        <div class="grid">
          <section>
            <h3>Card 3 — Test Checklist</h3>
            <ul>${kit.card3TestScenarios.en.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
          </section>
          <section>
            <h3>Card 4 — Debug Challenge & Facilitator Key</h3>
            <p><strong>Bug Symptom:</strong> ${escapeHtml(kit.card4DebugChallenge.symptom.en)}</p>
            <p><strong>Student Hint:</strong> ${escapeHtml(kit.card4DebugChallenge.hint.en)}</p>
            <p><strong>Facilitator Answer Key:</strong> ${escapeHtml(kit.card4DebugChallenge.answerKey.en)}</p>
          </section>
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Gursha Grade 7 Offline Task Cards Kit</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0F172A; background: #FFFFFF; margin: 24px; line-height: 1.5; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    h2 { font-size: 18px; margin: 4px 0; }
    h3 { font-size: 15px; margin: 12px 0 6px; border-bottom: 1px solid #CBD5E1; padding-bottom: 4px; }
    h4 { font-size: 13px; margin: 8px 0 4px; }
    .banner { border: 2px solid #B45309; background: #FFFBEB; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; }
    .kit-card { border: 1px solid #64748B; border-radius: 10px; padding: 16px; margin-bottom: 24px; page-break-inside: avoid; }
    .eyebrow { font-family: monospace; font-size: 12px; font-weight: bold; color: #1E40AF; margin: 0; }
    .notice { font-size: 12px; color: #92400E; margin: 4px 0; }
    .filename { font-size: 12px; color: #334155; margin: 2px 0 8px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    pre { background: #F8FAFC; border: 1px solid #CBD5E1; padding: 10px; font-size: 11px; overflow-x: auto; border-radius: 6px; }
    code { font-family: monospace; }
    @media print { body { margin: 12px; } .kit-card { page-break-after: always; } }
  </style>
</head>
<body>
  <h1>Gursha Grade 7 App Creator — Offline Task Cards Bundle</h1>
  <div class="banner">
    <strong>Offline &amp; D005 Honesty Notice:</strong> MIT App Inventor (.aia import &amp; Screen1.Icon upload) remains <strong>UNVERIFIED</strong> on school hardware until tested per <code>feasibility-test-protocol.md</code>. Use these exact from-blank build cards offline anytime internet is unavailable. Zero student personal data is included.
  </div>
  ${sections}
</body>
</html>`;
}
