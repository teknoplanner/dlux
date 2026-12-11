import type { ToolMeta } from "./tools";

const LIMIT_FAQ: [string, string] = ["Is it really free?", "Yes. It uses the free Pollinations.ai API, which allows each visitor about one request every 45 seconds and a daily cap. A countdown shows when you can go again."];
const PRIVACY_FAQ: [string, string] = ["Is my text private?", "Your text is sent to the Pollinations.ai service to generate the answer, and we do not store it. Do not paste passwords, personal data or confidential documents."];

export const aiTools: ToolMeta[] = [
  {
    slug: "ai-image-generator",
    name: "AI Image Generator",
    category: "AI",
    title: "Free AI Image Generator: Text to Image, No Sign-Up",
    description: "Turn a text prompt into an image with a free AI image generator. Pick a style such as photo, anime or 3D, choose square, portrait or landscape, and download.",
    intro: "Describe what you want to see and the AI draws it. No account, no credits: just type, wait a few seconds and download.",
    steps: ["Describe the image in a sentence or two.", "Pick a style and a shape.", "Press Create image, then Download when it appears."],
    about: {
      heading: "Writing prompts that work",
      body: [
        "Name the subject first, then the setting, the light and the mood: “an old fisherman mending nets on a pier at sunrise, soft golden light” beats “fisherman”. Adding a style such as watercolor or pixel art changes the whole look.",
        "Each press uses a new random seed, so the same prompt gives a different picture every time. A safe-content filter is on, and people or logos may come out imperfect, as with any AI image model.",
      ],
    },
    faq: [
      LIMIT_FAQ,
      ["Can I use the images commercially?", "Check Pollinations.ai’s current terms before commercial use. Avoid prompts that copy a real person, artist or brand."],
      ["Why did it fail?", "The free service can be busy, or your daily limit may be used up. Wait a few minutes and try again."],
    ],
  },
  {
    slug: "paraphrasing-tool",
    name: "AI Paraphrasing Tool",
    category: "AI",
    title: "Free AI Paraphrasing Tool: Rewrite Text in 6 Styles",
    description: "Paraphrase sentences and paragraphs with AI in standard, fluent, formal, simple, shorter or creative style. Works in English, Indonesian and many other languages.",
    intro: "Say the same thing in different words: smoother, simpler, more formal or shorter, while keeping the meaning.",
    steps: ["Paste your text (up to 3,000 characters).", "Pick a style.", "Press Paraphrase and copy the result."],
    about: {
      heading: "Use it to improve your writing, not to hide sources",
      body: [
        "Paraphrasing helps when a sentence feels clumsy, too stiff or too long. The Simple style is useful for explaining something to a wider audience, Formal for work emails and reports.",
        "Rewording someone else’s work does not make it yours. For school and publishing, still cite your sources; many schools treat AI-rewritten text as their own policy issue.",
      ],
    },
    faq: [LIMIT_FAQ, PRIVACY_FAQ, ["Does it work in Indonesian?", "Yes. It answers in the language of your text."]],
  },
  {
    slug: "ai-summarizer",
    name: "AI Text Summarizer",
    category: "AI",
    title: "AI Summarizer: Summarize Articles and Text for Free",
    description: "Summarize long articles, reports and notes with AI into key bullet points, a short paragraph or a one-sentence TL;DR. Free, no sign-up, many languages.",
    intro: "Get the gist of a long text in seconds. Paste it in and choose bullets, a paragraph or one line.",
    steps: ["Paste the text (up to 4,000 characters).", "Choose a format.", "Press Summarize and copy the summary."],
    about: {
      heading: "Getting a reliable summary",
      body: [
        "The AI is told to use only what is in your text, but it can still miss nuance or misread numbers. For anything important, read the original parts the summary points to.",
        "For a very long document, summarize it in sections and then summarize the summaries.",
      ],
    },
    faq: [LIMIT_FAQ, PRIVACY_FAQ, ["Can it summarize a web page or PDF?", "Copy the text from the page or PDF and paste it in."]],
  },
  {
    slug: "grammar-checker",
    name: "AI Grammar Checker",
    category: "AI",
    title: "Free AI Grammar Checker: Fix Grammar and Spelling",
    description: "Check grammar, spelling and punctuation with AI and get the corrected text plus a list of what changed. American or British English, and other languages too.",
    intro: "Paste an email, essay or post and get a clean version back, with the main fixes explained so you learn from them.",
    steps: ["Paste your text.", "Pick American or British spelling.", "Press Check grammar and review the changes before copying."],
    about: {
      heading: "What it catches",
      body: [
        "Typical fixes include subject-verb agreement, tense, articles (a, an, the), commas, apostrophes and commonly confused words such as their, there and they’re.",
        "The checker keeps your meaning and tone, but review each change: AI can occasionally “fix” something that was right, especially names and technical terms.",
      ],
    },
    faq: [LIMIT_FAQ, PRIVACY_FAQ, ["Does it check Indonesian?", "Yes. It corrects text in the language you write in."]],
  },
  {
    slug: "ai-translator",
    name: "AI Translator",
    category: "AI",
    title: "AI Translator: Natural Translation in 19 Languages",
    description: "Translate text with AI into English, Indonesian, Spanish, Japanese, Arabic and more, in a natural, formal or casual tone. The source language is detected for you.",
    intro: "Get a translation that reads like a person wrote it, and choose how formal it should sound.",
    steps: ["Paste your text in any language.", "Pick the language to translate into and a tone.", "Press Translate and copy the result."],
    about: {
      heading: "AI translation versus word-by-word",
      body: [
        "Language models translate whole sentences in context, so idioms and word order usually come out more natural than older tools. The tone option lets you match a business email or a chat message.",
        "For legal, medical or official documents, use a certified human translator. AI may get specialist terms wrong.",
      ],
    },
    faq: [LIMIT_FAQ, PRIVACY_FAQ, ["Which languages are supported?", "19 target languages are listed, and the source can be almost any language."]],
  },
  {
    slug: "caption-generator",
    name: "AI Caption and Hashtag Generator",
    category: "AI",
    title: "AI Caption Generator: Instagram and TikTok Captions",
    description: "Write 5 caption ideas with hashtags for Instagram, TikTok, Facebook, LinkedIn or X from a short description of your post. Pick a mood and a language. Free.",
    intro: "Stuck on what to write under a photo or video? Describe the post and get five captions with hashtags to choose from.",
    steps: ["Describe the post in a sentence.", "Choose the platform, mood and language.", "Press Write captions and copy your favourite."],
    about: {
      heading: "Make the caption yours",
      body: [
        "The best captions sound like you. Use an idea from the list and change a word or two, add a personal detail, or end with a question to invite comments.",
        "Five to ten relevant hashtags tend to work better than thirty generic ones. Remove any that do not match your post.",
      ],
    },
    faq: [LIMIT_FAQ, ["Can I write captions in Indonesian?", "Yes. Choose Indonesian in the language list."], ["Does it see my photo?", "No. It only uses your description."]],
  },
  {
    slug: "game-name-generator",
    name: "Game Name Generator",
    category: "AI",
    title: "Game Name Generator: Cool Names for Free Fire and ML",
    description: "Generate cool, cute or funny gamer names for Free Fire, Mobile Legends, PUBG Mobile, Roblox and more, with or without symbols, within each game’s length limit.",
    intro: "Get 15 fresh name ideas for your next account or squad, sized to fit the game you play.",
    steps: ["Pick the game and a style.", "Choose whether to add symbols, and add a word you like.", "Press Generate names, copy one and check it in the game."],
    about: {
      heading: "Tips for a name that sticks",
      body: [
        "Short names are easier for teammates to call out. A word that means something to you, mixed with a symbol or a number, is more likely to be free than a common word alone.",
        "Games block some characters and check names against their own rules. If a symbol is rejected, try the plain version or swap the symbol; the invisible character tool helps with spacing.",
      ],
    },
    faq: [LIMIT_FAQ, ["Will the name be available?", "We cannot check. Each game checks availability when you set the name."], ["Why do some symbols show as boxes?", "Your phone’s font lacks that symbol. Pick a name with simpler symbols."]],
    product: "finger-sleeves",
  },
  {
    slug: "ai-email-writer",
    name: "AI Email Writer",
    category: "AI",
    title: "AI Email Writer: Write Professional Emails Fast",
    description: "Write a clear email with a subject line from a few notes: leave requests, follow-ups, complaints, apologies. Choose tone and language. Free AI email generator.",
    intro: "Tell it what the email needs to say and who it is for. You get a ready-to-edit draft with a subject line.",
    steps: ["Write the main points in plain words.", "Add who it is to and pick a tone.", "Press Write email, fill in any [placeholders] and send it from your own email app."],
    about: {
      heading: "Good emails are short",
      body: [
        "The writer keeps drafts concise and puts the request near the top. Anything it does not know, such as names or dates, appears as [placeholders] so nothing is made up.",
        "Read the draft once before sending: adjust the greeting, check dates and remove anything that does not sound like you.",
      ],
    },
    faq: [LIMIT_FAQ, PRIVACY_FAQ, ["Does it send the email?", "No. Copy the draft into your own email app."]],
  },
  {
    slug: "youtube-title-generator",
    name: "YouTube Title and Description Generator",
    category: "AI",
    title: "YouTube Title Generator: Titles, Description and Tags",
    description: "Generate 10 YouTube title ideas, an SEO description and tags from a short video summary, for long videos or Shorts. Choose your keyword and language. Free.",
    intro: "Plan the text around your next upload: title options, a description that hooks viewers in the first two lines, and tags.",
    steps: ["Describe the video in a sentence or two.", "Add your main keyword and pick the format and language.", "Press Generate and copy the parts you like."],
    about: {
      heading: "What helps a video get found",
      body: [
        "Put the main keyword near the start of the title and in the first two lines of the description, which show in search results. Keep titles under about 70 characters so they are not cut off.",
        "Clicks depend on the thumbnail and title together, and on keeping the promise. Titles that mislead viewers tend to lose watch time.",
      ],
    },
    faq: [LIMIT_FAQ, ["Do tags still matter?", "Only a little. YouTube says the title, thumbnail and description matter more."], ["Can I use it for Shorts?", "Yes. Choose Short as the format."]],
  },
];
