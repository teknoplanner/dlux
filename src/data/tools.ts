import { batch2 } from "./tools-batch2.ts";
import { batch3 } from "./tools-batch3.ts";
import { batch4 } from "./tools-batch4.ts";
import { aiTools } from "./tools-ai.ts";
import { liveTools } from "./tools-live.ts";
import { appTools } from "./tools-apps.ts";
import { toolsX1 } from "./tools-x1.ts";
import { toolsX2 } from "./tools-x2.ts";
import { toolsX3 } from "./tools-x3.ts";
import { toolsX4 } from "./tools-x4.ts";
import { toolsX5 } from "./tools-x5.ts";

// Registry of free browser tools under /en/tools/. Pure data: the sitemap script reads it too.

export type ToolCategory = "Calculators" | "Money" | "Text" | "Random" | "Time" | "Converters" | "Gaming" | "Education" | "Health" | "Images" | "Device tests" | "AI" | "Live data" | "PDF" | "Media" | "Home & DIY" | "Math";

export interface ToolMeta {
  slug: string;
  name: string;
  category: ToolCategory;
  title: string; // <title>, under 60 characters before the site suffix
  description: string; // meta description, 140-160 characters
  intro: string;
  steps: string[];
  about: { heading: string; body: string[] };
  faq: [string, string][];
  product?: string; // amazonProducts id
  app?: string; // apps slug
}

export const CATEGORY_ORDER: ToolCategory[] = ["PDF", "AI", "Media", "Live data", "Calculators", "Math", "Money", "Home & DIY", "Text", "Converters", "Time", "Random", "Education", "Health", "Images", "Gaming", "Device tests"];

export const tools: ToolMeta[] = [
  {
    slug: "word-counter",
    name: "Word Counter",
    category: "Text",
    title: "Word Counter: Count Words, Characters and Reading Time",
    description: "Paste or type your text to count words, characters with and without spaces, sentences, paragraphs, and reading time. Free, instant, and nothing leaves your browser.",
    intro: "Check the length of an essay, a cover letter, a tweet or a product description while you write. Counts update as you type, and your text never leaves this page.",
    steps: ["Paste or type your text in the box.", "Read the counts under the box; they update on every keystroke.", "Use the reading time to judge whether a blog post or speech is the right length."],
    about: {
      heading: "How the counts are worked out",
      body: [
        "A word is any run of characters between spaces or line breaks, the same rule most word processors use, so hyphenated words like “well-known” count once.",
        "Reading time assumes 238 words per minute, the average silent reading speed for adults found in a 2019 review of 190 studies. Speaking time uses 140 words per minute, a comfortable pace for a presentation.",
      ],
    },
    faq: [
      ["Is my text saved or uploaded?", "No. The counting runs in your browser, and nothing is sent to a server."],
      ["Do numbers count as words?", "Yes. “2026” or “42” counts as one word, as it does in Microsoft Word and Google Docs."],
      ["How many words is a 5-minute speech?", "About 700 words at a relaxed speaking pace of 140 words per minute."],
    ],
    product: "capacitive-stylus",
  },
  {
    slug: "case-converter",
    name: "Case Converter",
    category: "Text",
    title: "Case Converter: UPPER, lower, Title and Sentence case",
    description: "Convert text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case or kebab-case in one click, then copy it. Free and private, no sign-up.",
    intro: "Fix text that was typed with Caps Lock on, tidy up a headline, or turn a phrase into a variable name. Pick a style and copy the result.",
    steps: ["Paste your text.", "Pick the case you want.", "Press Copy and paste the result where you need it."],
    about: {
      heading: "Which case to use when",
      body: [
        "Title Case capitalises the main words and keeps short words such as “of”, “and” and “the” lower case unless they start the title, which matches the AP and Chicago styles for most headlines.",
        "Sentence case only capitalises the first letter of each sentence. Many style guides, including Google’s, now prefer it for headings and buttons because it is easier to read.",
        "camelCase, snake_case and kebab-case are for code, file names and URLs, where spaces are not allowed.",
      ],
    },
    faq: [
      ["Does it keep my line breaks?", "Yes. Only the letters change; spacing and punctuation stay as they are."],
      ["Will Title Case capitalise names correctly?", "It capitalises the first letter of every main word. Check brand names like “iPhone” by hand afterwards."],
      ["Does it work with accented letters?", "Yes. Letters such as é, ü and ñ change case correctly."],
    ],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "Calculators",
    title: "Percentage Calculator: % of a Number, % Change and More",
    description: "Work out what X% of a number is, what percent one number is of another, and the percentage increase or decrease between two values. Free with worked formulas.",
    intro: "Three everyday percentage questions in one place: a share of a total, one number as a percent of another, and how much something went up or down.",
    steps: ["Pick the question that matches what you want to know.", "Type the two numbers.", "Read the answer and the formula used to get it."],
    about: {
      heading: "The three formulas",
      body: [
        "X% of Y is Y × X ÷ 100. For example 15% of 80 is 80 × 15 ÷ 100 = 12.",
        "X is what percent of Y is X ÷ Y × 100. For example 12 is 15% of 80.",
        "Percentage change is (new − old) ÷ old × 100. A price that goes from 80 to 92 rose by 15%.",
      ],
    },
    faq: [
      ["Why is a 50% drop followed by a 50% rise not back to the start?", "Because the rise is worked out on the smaller number. 100 drops to 50, and 50% of 50 is only 25, so you end at 75."],
      ["How do I add 10% to a price?", "Multiply by 1.10. To take 10% off, multiply by 0.90."],
      ["What is the difference between percent and percentage points?", "If a rate goes from 4% to 6%, it rose by 2 percentage points, which is a 50% increase."],
    ],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    category: "Time",
    title: "Age Calculator: Exact Age in Years, Months and Days",
    description: "Enter a date of birth to get the exact age in years, months and days, plus total days and weeks lived and the countdown to the next birthday. Free and private.",
    intro: "Find an exact age for a form, a milestone or just for fun. It handles leap years and month lengths for you.",
    steps: ["Enter the date of birth.", "Leave “Age on” as today, or pick another date.", "Read the age and the days until the next birthday."],
    about: {
      heading: "How exact age is counted",
      body: [
        "Years and months are counted first, then the leftover days, the same way people say an age out loud. If the day of the month has not come yet, a month is borrowed and its real length is used.",
        "People born on 29 February have their birthday counted on 28 February in years that are not leap years, which is the rule most countries use for legal age.",
      ],
    },
    faq: [
      ["Can I work out an age on a past or future date?", "Yes. Change the “Age on” date to any day."],
      ["Is my date of birth stored?", "No. Everything is worked out in your browser."],
      ["Why is my age in days different on another site?", "Some sites count the birth day itself. This one counts full days between the two dates."],
    ],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    category: "Calculators",
    title: "BMI Calculator for Adults: Metric and Imperial",
    description: "Calculate body mass index from height and weight in kg and cm or lb and ft/in, see the WHO weight category, and the healthy weight range for your height.",
    intro: "Body mass index is a quick screening number that compares weight with height. Enter yours in metric or imperial units.",
    steps: ["Choose metric or imperial.", "Enter height and weight.", "See your BMI, the WHO category and the healthy weight range for your height."],
    about: {
      heading: "What BMI can and cannot tell you",
      body: [
        "BMI is weight in kilograms divided by height in metres squared. The World Health Organization groups adults as underweight below 18.5, healthy from 18.5 to 24.9, overweight from 25 to 29.9, and obesity from 30.",
        "It does not measure body fat directly. Muscular people can read as overweight, and some Asian health bodies use lower cut-offs. It is not meant for children, teenagers or pregnancy. Talk to a doctor about what your number means for you.",
      ],
    },
    faq: [
      ["Is BMI accurate for athletes?", "Often not. Muscle weighs more than fat, so a lean athlete can have a BMI above 25."],
      ["Can children use this calculator?", "No. Children and teenagers need BMI-for-age percentiles, which depend on age and sex."],
      ["What is a healthy BMI?", "For most adults, 18.5 to 24.9 according to the WHO."],
    ],
  },
  {
    slug: "loan-calculator",
    name: "Loan Calculator",
    category: "Money",
    title: "Loan Calculator: Monthly Payment and Total Interest",
    description: "Work out the monthly payment, total interest and total cost of a car loan, mortgage or personal loan, with a year-by-year amortization schedule. Free, no sign-up.",
    intro: "See what a loan really costs before you sign. Change the rate or the term and watch the payment and the interest move.",
    steps: ["Enter the amount you want to borrow.", "Enter the yearly interest rate and the term.", "Compare the monthly payment with the total interest paid."],
    about: {
      heading: "How the payment is calculated",
      body: [
        "This uses the standard amortizing loan formula: payment = P × r ÷ (1 − (1 + r)^−n), where P is the amount borrowed, r the monthly rate and n the number of monthly payments.",
        "Early payments are mostly interest and later ones mostly principal. That is why paying a little extra in the first years saves the most. Fees, insurance and taxes are not included.",
      ],
    },
    faq: [
      ["Does a shorter term save money?", "Usually yes. The monthly payment is higher, but you pay interest for fewer months."],
      ["Is APR the same as the interest rate?", "No. APR adds fees to the rate, so it is the better number for comparing lenders."],
      ["Can I use it for a mortgage?", "Yes, for the loan part. Add property tax and insurance separately."],
    ],
  },
  {
    slug: "compound-interest-calculator",
    name: "Compound Interest Calculator",
    category: "Money",
    title: "Compound Interest Calculator with Monthly Deposits",
    description: "See how savings grow with compound interest and regular monthly deposits. Choose yearly, quarterly, monthly or daily compounding and view a year-by-year table.",
    intro: "Small amounts added every month grow faster than most people expect. Try different rates and time spans to see how much of the final balance is interest.",
    steps: ["Enter a starting amount and a monthly deposit.", "Set the yearly rate, the number of years and how often interest compounds.", "Read the final balance and the year-by-year table."],
    about: {
      heading: "Why time matters more than rate",
      body: [
        "With compounding, each year’s interest earns interest the next year. At 7% a year, money roughly doubles every 10 years (the rule of 72: 72 ÷ 7 ≈ 10).",
        "Returns are never guaranteed. This calculator assumes a fixed rate and ignores taxes, fees and inflation, so treat the result as an illustration, not a forecast.",
      ],
    },
    faq: [
      ["What is the rule of 72?", "Divide 72 by the yearly rate to estimate how many years it takes for money to double."],
      ["Does daily compounding make a big difference?", "A little. At 5% for 10 years, daily compounding gives about 1.2% more than yearly compounding."],
      ["Are deposits made at the start or end of the month?", "At the start of each month, before that month’s interest."],
    ],
  },
  {
    slug: "tip-calculator",
    name: "Tip Calculator",
    category: "Money",
    title: "Tip Calculator: Tip Amount and Split the Bill",
    description: "Work out the tip and total for any bill, choose 10, 15, 18, 20 or a custom percent, and split it evenly between friends. Free, fast and works on your phone.",
    intro: "Sort out the bill at the table in a few taps. Pick a tip percentage and the number of people, and everyone knows what to pay.",
    steps: ["Enter the bill amount.", "Pick a tip percentage or type your own.", "Set how many people are paying."],
    about: {
      heading: "Tipping customs differ by country",
      body: [
        "In the United States 15 to 20% is usual at sit-down restaurants. In the UK and much of Europe a service charge is often already on the bill, and 10% is a common extra if it is not.",
        "In Japan and South Korea tipping is not expected and can cause confusion. Check the bill for a service charge before adding a tip.",
      ],
    },
    faq: [
      ["Should I tip on the amount before or after tax?", "Many people tip on the pre-tax amount. Enter whichever you prefer."],
      ["How do I split unevenly?", "Work out each person’s share of the bill first, then use the same tip percentage on each."],
      ["Does it round the amount per person?", "It shows cents. Round up by hand if you are paying cash."],
    ],
  },
  {
    slug: "days-between-dates",
    name: "Days Between Dates",
    category: "Time",
    title: "Days Between Dates Calculator: Days, Weeks, Workdays",
    description: "Count the days between two dates, with an option to include the end date, plus weeks, months and working days from Monday to Friday. Free date difference calculator.",
    intro: "How many days until a trip, since a start date, or left before a deadline? Pick two dates and get the answer in days, weeks and working days.",
    steps: ["Pick the start date.", "Pick the end date.", "Turn on “Include end date” if both days should count."],
    about: {
      heading: "Counting the end date or not",
      body: [
        "From Monday to Friday is 4 days if you count the nights in between, or 5 days if both Monday and Friday count, as for a hotel stay versus a working week.",
        "Working days count Monday to Friday only. Public holidays differ by country and are not removed, so subtract them by hand.",
      ],
    },
    faq: [
      ["Are leap years included?", "Yes. 29 February is counted whenever it falls between the dates."],
      ["Can the end date be before the start date?", "Yes. The result is shown as a negative number of days."],
      ["Does it handle daylight saving time?", "Yes. Days are counted on the calendar, so clock changes do not shift the result."],
    ],
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    category: "Converters",
    title: "Unit Converter: Length, Weight, Temperature, Volume",
    description: "Convert length, weight, temperature, volume, area, speed and data sizes between metric and imperial units, with every result shown at once. Free and offline-friendly.",
    intro: "One converter for the units people look up most: miles and kilometres, pounds and kilograms, Fahrenheit and Celsius, cups and millilitres.",
    steps: ["Pick what you are measuring.", "Enter a value and its unit.", "Read the same value in every other unit."],
    about: {
      heading: "Exact conversion factors",
      body: [
        "Factors use exact international definitions: 1 inch is 2.54 cm, 1 pound is 0.45359237 kg, and 1 US gallon is 3.785411784 litres.",
        "Data sizes show both decimal units (1 megabyte = 1,000,000 bytes), which drive makers use, and binary units (1 mebibyte = 1,048,576 bytes), which many operating systems use. That is why a 1 TB drive shows about 931 GB on a computer.",
      ],
    },
    faq: [
      ["Why are there two gallons?", "The US gallon (3.785 L) and the UK imperial gallon (4.546 L) are different sizes."],
      ["How do I convert Celsius to Fahrenheit in my head?", "Double it and add 30. It is close for everyday temperatures; the exact formula is × 1.8 + 32."],
      ["Is a cup the same everywhere?", "No. This uses the US cup of 236.6 ml. A metric cup is 250 ml."],
    ],
  },
  {
    slug: "color-converter",
    name: "Color Converter and Contrast Checker",
    category: "Converters",
    title: "HEX to RGB Color Converter and Contrast Checker",
    description: "Convert colors between HEX, RGB and HSL, preview them, and check text contrast against WCAG AA and AAA. A free color tool for designers and developers.",
    intro: "Paste a HEX code or pick a color to get its RGB and HSL values, then check whether text in that color is readable on your background.",
    steps: ["Pick a color or type a HEX code such as #10b981.", "Copy the RGB or HSL value you need.", "Pick a background color to check contrast."],
    about: {
      heading: "What the contrast numbers mean",
      body: [
        "The Web Content Accessibility Guidelines ask for a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text (AA). The stricter AAA level asks for 7:1 and 4.5:1.",
        "Low contrast is one of the most common accessibility problems on the web and makes text hard to read in sunlight for everyone.",
      ],
    },
    faq: [
      ["Can I use 3-digit HEX codes?", "Yes. #0f0 is read as #00ff00."],
      ["Is HSL better than RGB?", "It is easier for people to adjust: change lightness to get a tint or shade of the same hue."],
      ["What counts as large text?", "At least 24 px, or 18.66 px when bold."],
    ],
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    category: "Random",
    title: "Strong Password Generator: Random and Secure",
    description: "Generate strong random passwords with your choice of length, letters, numbers and symbols. Made on your device with a secure random source; nothing is sent.",
    intro: "Make a long, random password for each account. The password is created on your device using its cryptographic random generator and is never sent or stored.",
    steps: ["Choose a length; 16 or more is a good default.", "Pick which kinds of characters to include.", "Copy the password into your password manager."],
    about: {
      heading: "What makes a password strong",
      body: [
        "Length matters most. Every extra character multiplies the number of guesses an attacker needs. The strength meter shows bits of entropy: 60 bits is fair, 80 or more is strong.",
        "Use a different password for every site and keep them in a password manager. Reusing one password is how a leak on one site opens your other accounts.",
      ],
    },
    faq: [
      ["Is it safe to generate a password on a website?", "This page creates it in your browser with crypto.getRandomValues and sends nothing over the network. You can even load the page and go offline."],
      ["What does “avoid look-alike characters” do?", "It leaves out l, I, 1, O and 0 so the password is easier to read and type by hand."],
      ["How long should a password be?", "At least 12 characters; 16 or more for email and banking."],
    ],
  },
  {
    slug: "random-number-generator",
    name: "Random Number Generator",
    category: "Random",
    title: "Random Number Generator: Pick Numbers in Any Range",
    description: "Pick one or many random numbers between any two values, with or without repeats, and sort the results. Fair, unbiased and free for raffles, games and classrooms.",
    intro: "Draw a winning ticket, choose who goes first, or generate test data. Set a range and how many numbers you need.",
    steps: ["Set the lowest and highest number.", "Choose how many numbers and whether they may repeat.", "Press Generate."],
    about: {
      heading: "How fair is it?",
      body: [
        "Numbers come from your browser’s cryptographic random generator with rejection sampling, which removes the small bias a simple remainder would add. Every number in the range has the same chance.",
        "With “No repeats” on, each number can be drawn only once, like pulling tickets out of a hat.",
      ],
    },
    faq: [
      ["Can I use it for a giveaway?", "Yes. Number your entries, set the range to match, and draw."],
      ["What is the largest range?", "Any whole numbers between −1,000,000,000 and 1,000,000,000."],
      ["Why can I not draw more numbers than the range with no repeats?", "There are not enough different numbers. Widen the range or allow repeats."],
    ],
  },
  {
    slug: "coin-flip",
    name: "Coin Flip",
    category: "Random",
    title: "Flip a Coin Online: Heads or Tails",
    description: "Flip a virtual coin for a fair heads or tails, see the running tally of results, and flip many coins at once. Free, quick and uses a fair random source.",
    intro: "Settle a decision or start a game with a fair coin toss. The tally shows how the results even out over many flips.",
    steps: ["Press Flip.", "Read heads or tails.", "Flip again to see the tally build up."],
    about: {
      heading: "Is a real coin fair?",
      body: [
        "A 2023 study of 350,757 real coin tosses found a coin lands on the same side it started about 50.8% of the time. This virtual coin has no starting side, so it is an even 50/50.",
        "Runs of five or six heads in a row are normal. Over a few hundred flips the split moves close to half and half.",
      ],
    },
    faq: [
      ["Is the result random?", "Yes. It uses your browser’s cryptographic random generator."],
      ["Can I flip several coins?", "Yes. Choose how many coins to flip at once."],
      ["Does it remember past flips?", "Only until you leave the page or press Reset."],
    ],
  },
  {
    slug: "dice-roller",
    name: "Dice Roller",
    category: "Random",
    title: "Dice Roller: Roll D6, D20 and Any Number of Dice",
    description: "Roll one or many dice online, including d4, d6, d8, d10, d12 and d20 for board games and tabletop RPGs, with totals and a modifier. Free and fair.",
    intro: "Lost the dice for a board game, or need a quick d20 for a role-playing session? Pick the dice and roll.",
    steps: ["Choose the type of die.", "Choose how many to roll and any modifier.", "Press Roll and read each die and the total."],
    about: {
      heading: "Dice notation, briefly",
      body: [
        "Tabletop games write rolls like 3d6+2: roll three six-sided dice and add 2. This roller shows the same notation for each roll.",
        "Every face has the same chance. With 2d6 the totals are not equal, though: 7 comes up most often (1 in 6) and 2 or 12 least (1 in 36).",
      ],
    },
    faq: [
      ["Which dice are included?", "d4, d6, d8, d10, d12, d20 and d100."],
      ["Can I roll with advantage?", "Roll 2d20 and keep the higher die."],
      ["Are the rolls fair?", "Yes. They use your browser’s secure random generator."],
    ],
    product: "mobile-controller",
  },
  {
    slug: "random-name-picker",
    name: "Random Name Picker",
    category: "Random",
    title: "Random Name Picker: Pick a Winner from a List",
    description: "Paste a list of names and pick one or more at random for a giveaway, classroom or team draw. Optionally remove each winner so nobody is picked twice. Free.",
    intro: "Paste names one per line and draw a winner. Teachers use it to pick who answers next; streamers use it for giveaways.",
    steps: ["Paste the names, one per line.", "Choose how many to pick.", "Press Pick. Turn on “Remove picked names” to draw without repeats."],
    about: {
      heading: "Fair draws",
      body: [
        "Each name has the same chance. Duplicate lines count as separate entries, which is a simple way to give someone two tickets.",
        "Your list stays in your browser. Refreshing the page clears it.",
      ],
    },
    faq: [
      ["How many names can I add?", "Thousands. The limit is your device’s memory."],
      ["Are blank lines ignored?", "Yes."],
      ["Can I shuffle the whole list?", "Yes. Set the number to pick to the size of the list to get a random order."],
    ],
    product: "kids-tablet",
  },
  {
    slug: "online-timer",
    name: "Online Timer",
    category: "Time",
    title: "Online Countdown Timer with Alarm Sound",
    description: "Set a countdown timer in hours, minutes and seconds, or use quick presets, and hear an alarm when time is up. Works full screen on phone and desktop. Free.",
    intro: "A simple timer for cooking, workouts, exams or presentations. It keeps accurate time even if you switch tabs.",
    steps: ["Pick a preset or type minutes and seconds.", "Press Start.", "An alarm plays when it reaches zero."],
    about: {
      heading: "Why it stays accurate",
      body: [
        "Browsers slow down timers in background tabs. This timer works out the time left from the real clock each time it updates, so it does not drift even when the tab is hidden.",
        "The alarm is a short beep made in the browser, so it needs no download. Keep your device volume up.",
      ],
    },
    faq: [
      ["Will the alarm sound if the screen is locked?", "Phones may pause web pages when locked. Keep the screen on for important timers."],
      ["Can I pause and resume?", "Yes."],
      ["What is the longest timer?", "99 hours, 59 minutes and 59 seconds."],
    ],
  },
  {
    slug: "stopwatch",
    name: "Stopwatch",
    category: "Time",
    title: "Online Stopwatch with Lap Times",
    description: "A free online stopwatch with start, pause, reset and lap times to a hundredth of a second, with the fastest and slowest laps highlighted. Works on any device.",
    intro: "Time a run, a speech or a speed puzzle. Record laps and see which one was fastest.",
    steps: ["Press Start.", "Press Lap to record a split without stopping.", "Press Pause to stop, and Reset to clear."],
    about: {
      heading: "Lap time versus split time",
      body: [
        "A lap time is the time for one lap only. A split time is the total time since the start. This stopwatch shows both for each lap.",
        "Timing comes from the browser’s high-resolution clock, so it stays accurate even in a background tab.",
      ],
    },
    faq: [
      ["How precise is it?", "It shows hundredths of a second. Your reaction time when pressing the button is the bigger source of error."],
      ["Does it keep running if I switch tabs?", "Yes."],
      ["Can I use the keyboard?", "Yes. Space starts and pauses, L records a lap."],
    ],
  },
  {
    slug: "typing-speed-test",
    name: "Typing Speed Test",
    category: "Education",
    title: "Typing Speed Test: Check Your WPM and Accuracy",
    description: "Take a free 1-minute typing test to measure your words per minute and accuracy, with mistakes highlighted as you type. Try again with a new passage each time.",
    intro: "Find out how fast you really type. The test starts with your first key press and gives your speed in words per minute and your accuracy.",
    steps: ["Click the box and start typing the passage.", "Keep going until the timer ends.", "Read your WPM and accuracy, then try a new passage."],
    about: {
      heading: "What counts as a good speed",
      body: [
        "WPM uses the standard rule that one word is five characters, so long and short words count fairly. Only correctly typed characters count toward your speed.",
        "Many adults type 35 to 45 WPM. 60 WPM is comfortable for most office work, and professional typists often reach 70 or more. Accuracy matters more than speed while you are learning.",
      ],
    },
    faq: [
      ["How is accuracy calculated?", "Correct characters divided by all characters typed."],
      ["Can I take the test on a phone?", "Yes, though most people type faster on a physical keyboard."],
      ["How do I get faster?", "Practise touch typing for 10 to 15 minutes a day and look at the screen, not the keys."],
    ],
    product: "kids-tablet",
  },
  {
    slug: "gpa-calculator",
    name: "GPA Calculator",
    category: "Education",
    title: "GPA Calculator: 4.0 Scale with Credit Hours",
    description: "Calculate your grade point average on the 4.0 scale from letter grades and credit hours. Add as many courses as you need and see the result update instantly.",
    intro: "Add your courses, their letter grades and credit hours to see your semester GPA on the common US 4.0 scale.",
    steps: ["Add a row for each course.", "Pick the letter grade and enter the credit hours.", "Read your GPA at the bottom."],
    about: {
      heading: "How GPA is weighted",
      body: [
        "Each letter grade has points (A = 4.0, B = 3.0 and so on, with plus and minus grades in between). Points are multiplied by credit hours, added up, and divided by the total credits.",
        "Schools differ. Some give A+ a 4.3, and some weight honors or AP classes higher. Check your school’s handbook if your result must be exact.",
      ],
    },
    faq: [
      ["Is an A+ worth more than an A?", "On this scale both are 4.0, which is the most common rule."],
      ["How do I work out a cumulative GPA?", "Add all courses from every semester in one list."],
      ["Do pass/fail courses count?", "Usually not. Leave them out."],
    ],
    product: "kids-tablet",
  },
  {
    slug: "roman-numeral-converter",
    name: "Roman Numeral Converter",
    category: "Converters",
    title: "Roman Numeral Converter: Numbers to Roman and Back",
    description: "Convert numbers from 1 to 3999 into Roman numerals and Roman numerals back into numbers, with a step-by-step breakdown. Handy for dates, tattoos and homework.",
    intro: "Turn a year, a birthday or a chapter number into Roman numerals, or read the numerals on a clock or a film’s credits.",
    steps: ["Type a number or a Roman numeral.", "Read the conversion and how it is built.", "Copy the result."],
    about: {
      heading: "The rules of Roman numerals",
      body: [
        "Seven letters stand for values: I 1, V 5, X 10, L 50, C 100, D 500, M 1000. Values are added from left to right, except when a smaller one comes before a larger one, which means subtract: IV is 4 and XC is 90.",
        "Only I, X and C are put before a larger letter, and only before the next two sizes up. That is why 99 is XCIX, not IC. The standard form goes up to 3999, MMMCMXCIX.",
      ],
    },
    faq: [
      ["How do I write 2026?", "MMXXVI."],
      ["Why is there no zero?", "The Romans had no numeral for zero."],
      ["Is IIII ever correct?", "Some clock faces use IIII for 4, but the standard form is IV, so this converter rejects IIII."],
    ],
  },
  {
    slug: "free-fire-sensitivity",
    name: "Free Fire Sensitivity Calculator",
    category: "Gaming",
    title: "Free Fire Sensitivity Calculator by Phone (2026)",
    description: "Get a starting Free Fire sensitivity for General, Red Dot, 2x, 4x, Sniper and Free Look based on your phone’s RAM, refresh rate, screen size and play style.",
    intro: "Most sensitivity lists give one set of numbers for every phone. Your phone’s speed, refresh rate and screen size change how a value feels, so this calculator starts from those.",
    steps: ["Enter your phone’s RAM, refresh rate and screen size (in Settings > About phone).", "Pick your play style and how many fingers you use.", "Copy the values into Free Fire, then fine-tune them in Training mode."],
    about: {
      heading: "How the values are worked out",
      body: [
        "We start from the middle of the ranges most published guides recommend (General about 90, scopes lower as zoom increases) and adjust: slower phones and bigger screens get a little more speed, 90 and 120 Hz screens a little less, rushers more, snipers less on close-range scopes.",
        "No setting gives automatic headshots. Treat these numbers as a starting point, spend ten minutes in Training mode, and change one value at a time by 5 until drag shots stop overshooting the head.",
      ],
    },
    faq: [
      ["My game shows a maximum of 200. Does this work?", "Yes. Set “Slider maximum” to 200 and the values are scaled for you."],
      ["Should General always be 100?", "No. On fast 120 Hz phones a lower General often makes small aim corrections easier."],
      ["Does DPI matter?", "Changing the system DPI changes how far a swipe moves on screen. If you change it, set it once and keep it, then tune sensitivity."],
    ],
    product: "finger-sleeves",
  },
];

tools.push(...batch2, ...batch3, ...batch4, ...aiTools, ...liveTools, ...appTools, ...toolsX1, ...toolsX2, ...toolsX3, ...toolsX4, ...toolsX5);

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);

// The worksheet generator has its own page but appears in the index.
export const worksheetTool = {
  slug: "math-worksheet-generator",
  name: "Math Worksheet Generator",
  category: "Education" as ToolCategory,
  description: "Printable addition, subtraction, multiplication and division worksheets with an answer key.",
};
