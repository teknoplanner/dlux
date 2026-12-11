import type { ToolMeta } from "./tools";

const PRIVATE: [string, string] = ["Are my files uploaded?", "No. Everything happens inside your browser on your own device. The file never leaves it, so it also works with confidential documents."];

export const appTools: ToolMeta[] = [
  {
    slug: "sign-pdf",
    name: "Sign PDF",
    category: "PDF",
    title: "Sign PDF Online Free: Draw or Type Your Signature",
    description: "Sign a PDF for free in your browser. Draw your signature with a finger or mouse, or type it, place it on any page, resize it and download the signed PDF.",
    intro: "Sign contracts, forms and letters without printing. Your PDF stays on your device the whole time.",
    steps: ["Choose the PDF.", "Draw your signature, or type your name.", "Tap the page where it goes, drag to adjust, then download."],
    about: {
      heading: "Is a drawn signature legally valid?",
      body: [
        "In many countries a simple electronic signature, such as a drawn or typed one on a PDF, is accepted for everyday agreements like rental forms, quotes and permission slips. Some documents, such as property deeds or notarized papers, need a certified digital signature or a wet signature instead.",
        "If you are unsure, ask the person who sent the document which kind of signature they accept. You can place the signature several times, for example to initial every page.",
      ],
    },
    faq: [
      PRIVATE,
      ["Can I sign on my phone?", "Yes. Draw with your finger in the signature box, then tap the page to place it."],
      ["Can I add my initials on every page?", "Yes. Each tap adds the current signature, so tap once on every page that needs it."],
      ["Does it work with password protected PDFs?", "No. Remove the password first, then sign."],
    ],
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    category: "PDF",
    title: "Merge PDF Files Online Free: Combine PDFs in Order",
    description: "Combine several PDF files into one, in the order you choose. Free, no upload, no watermark and no sign-up. Works on phones and computers.",
    intro: "Join reports, scans and receipts into a single PDF in seconds.",
    steps: ["Choose two or more PDF files.", "Use the arrows to put them in order.", "Press Merge and the combined PDF downloads."],
    about: {
      heading: "Tips for merging",
      body: [
        "The files are joined in the order of the list, and every page keeps its original size and quality. Links and form fields inside the pages are kept where possible.",
        "Need only some pages from a file? Use the Split PDF tool first to pull out the pages you want, then merge the results.",
      ],
    },
    faq: [PRIVATE, ["Is there a file size limit?", "No fixed limit. Very large files depend on your device’s memory; a phone handles around 100 MB in total comfortably."], ["Is a watermark added?", "No. The merged file contains only your pages."]],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    category: "PDF",
    title: "Split PDF Online Free: Extract or Delete PDF Pages",
    description: "Split a PDF by picking pages from thumbnails or typing a range like 1-3, 5. Extract them into a new PDF, delete pages, or save each page as its own file.",
    intro: "See every page, tap the ones you need and save them as a new PDF.",
    steps: ["Choose a PDF.", "Tap pages to select them, or type a range such as 1-3, 8.", "Extract them, delete them, or save one file per page."],
    about: {
      heading: "Three ways to split",
      body: [
        "Extract makes a new PDF from only the selected pages, for example one chapter of a book or the signed page of a contract. Delete selected does the opposite and keeps everything else, which is handy for removing blank or wrong pages.",
        "One file per page saves every selected page as its own PDF. Your browser may ask once to allow several downloads.",
      ],
    },
    faq: [PRIVATE, ["How do I type a range?", "Use commas and dashes: 1-3, 5, 9- means pages 1 to 3, page 5 and page 9 to the end."], ["Does it reduce quality?", "No. Pages are copied as they are, without re-compressing."]],
  },
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    category: "PDF",
    title: "JPG to PDF Converter: Combine Images into One PDF",
    description: "Turn JPG, PNG or WebP photos into one PDF. Reorder the pages, choose A4, Letter or original size and a margin. Free, private and works on your phone.",
    intro: "Make one tidy PDF from photos of documents, receipts or homework.",
    steps: ["Choose one or more images.", "Reorder them with the arrows.", "Pick the page size and margin, then press Create PDF."],
    about: {
      heading: "Getting a clean document",
      body: [
        "For photos of paper documents, A4 with a small margin looks the most like a real scan. Same as image keeps each photo at its own size, which suits screenshots and artwork.",
        "Phone photos are rotated the right way automatically. Shoot in good light and straight from above for the sharpest result.",
      ],
    },
    faq: [PRIVATE, ["Can I add HEIC photos from an iPhone?", "Safari on iPhone can read HEIC directly. In other browsers, share the photo as JPG first."], ["How many images can I add?", "As many as your device can hold in memory. Dozens of photos work fine."]],
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    category: "PDF",
    title: "PDF to JPG Converter: Save PDF Pages as Images",
    description: "Convert every page of a PDF to a JPG or PNG image in normal, high or print quality. Download single pages or all of them. Free and nothing is uploaded.",
    intro: "Turn PDF pages into images you can post, send in chat or put in a presentation.",
    steps: ["Choose a PDF.", "Pick JPG or PNG and the quality.", "Download the pages you need, or all of them."],
    about: {
      heading: "Which format and quality to pick",
      body: [
        "JPG gives small files that are fine for sharing and social media. PNG keeps text and lines perfectly sharp, which is better for diagrams and screenshots, but files are larger.",
        "High quality is twice the PDF’s normal size and is a good default. Print quality is three times, for posters or zooming in on details.",
      ],
    },
    faq: [PRIVATE, ["Why is the first page slow?", "The PDF engine loads once when you first use the tool. After that, pages convert quickly."], ["Can I convert only one page?", "All pages are converted, and you download just the ones you need."]],
  },
  {
    slug: "image-to-text",
    name: "Image to Text (OCR)",
    category: "Images",
    title: "Image to Text Converter: Free OCR in 20 Languages",
    description: "Copy text from photos, screenshots and scanned documents with free OCR. Supports English, Indonesian, Japanese, Chinese, Arabic and more. Runs on your device.",
    intro: "Pull the text out of any picture: a screenshot, a photo of a page, a receipt or a sign. Then copy it or save it as a .txt file.",
    steps: ["Choose an image, drop it, or paste a screenshot with Ctrl+V.", "Pick the language of the text.", "Copy the text or download it as .txt."],
    about: {
      heading: "Getting the most accurate text",
      body: [
        "OCR works best on sharp, evenly lit images where the text is straight. Crop away the edges, avoid shadows over the page and take the photo from directly above. Printed text reads far better than handwriting.",
        "Choosing the right language matters: it tells the engine which letters and words to expect. For a page that mixes English and Indonesian, pick English + Indonesian.",
      ],
    },
    faq: [
      ["Is my image uploaded?", "No. The OCR engine downloads into your browser once and reads the image on your own device."],
      ["Can it read handwriting?", "Neat block letters often work. Joined-up handwriting usually comes out with many mistakes."],
      ["Can it read a PDF?", "Turn the PDF pages into images first with the PDF to JPG tool, then read them here."],
    ],
  },
  {
    slug: "remove-background",
    name: "Background Remover",
    category: "Images",
    title: "Remove Background from Photo Free: AI, No Upload",
    description: "Remove the background from portraits and selfies with AI that runs in your browser. Get a transparent PNG or a white, black or green background. No upload, no watermark.",
    intro: "Cut yourself out of any photo in one step, for profile pictures, ID photos, thumbnails and designs.",
    steps: ["Choose a photo.", "Wait while the AI separates the subject from the background.", "Pick a new background or keep it transparent, then download."],
    about: {
      heading: "Getting a clean cut-out",
      body: [
        "The tool uses MODNet, a small AI model trained on portraits, so it is at its best with people: selfies, profile pictures, ID and passport photos, and team photos. Hair edges come out soft and natural instead of jagged.",
        "The model downloads once (about 7 MB) and your browser keeps it, so the next photos are quick. A subject that stands out clearly from the background gives the cleanest result. For products and objects, results vary.",
      ],
    },
    faq: [
      ["Is my photo uploaded?", "No. The AI model runs in your browser, on your own device. Your photo never leaves it."],
      ["Is there a watermark or size limit?", "No watermark. The result keeps the full size of your original photo."],
      ["Does it work for product photos?", "It is trained on people, so products and pets can come out with rough edges. Shoot them on a plain, contrasting background for the best chance."],
    ],
  },
  {
    slug: "screen-recorder",
    name: "Screen Recorder",
    category: "Media",
    title: "Free Online Screen Recorder: Record Screen with Audio",
    description: "Record your screen, a window or a browser tab with system sound and your microphone, right in the browser. No install, no watermark, no time limit. Download as video.",
    intro: "Make a quick tutorial, record a bug, or save a video call, without installing anything.",
    steps: ["Choose whether to include your microphone.", "Press Start and pick the screen, window or tab.", "Press Stop, watch it back and download the video."],
    about: {
      heading: "Tips for a good recording",
      body: [
        "To capture the sound of a video or a call, share a browser tab and tick Share tab audio. Recording a whole screen captures system sound only on some computers, mainly Windows with Chrome or Edge.",
        "Close notifications and unrelated tabs before you start. The video is saved as MP4 or WebM depending on your browser; both play in modern players and upload fine to YouTube.",
      ],
    },
    faq: [
      ["Does it work on phones?", "No. Mobile browsers do not allow web pages to record the screen. Use the screen recorder built into Android or iPhone instead."],
      ["Is there a time limit or watermark?", "Neither. Long recordings only need enough free memory on your computer."],
      ["Is the video uploaded?", "No. It is recorded and kept on your device until you download it."],
    ],
  },
  {
    slug: "voice-recorder",
    name: "Voice Recorder",
    category: "Media",
    title: "Online Voice Recorder: Record Audio Free in Browser",
    description: "Record your voice with the microphone in your browser, pause and resume, play it back and download the audio. Free, no sign-up, works on phones and computers.",
    intro: "Record a voice note, a podcast take, a song idea or a lecture, and download it in one tap.",
    steps: ["Press Start recording and allow the microphone.", "Pause and resume as needed.", "Stop to save it, then play it back or download."],
    about: {
      heading: "Better sound in a minute",
      body: [
        "Keep the microphone about a hand’s width from your mouth and slightly to the side to avoid pops. A small room with soft furniture sounds far better than a bare, echoing one.",
        "The waveform shows that you are being picked up. If it barely moves, move closer; if it hits the top and bottom all the time, move back a little.",
      ],
    },
    faq: [
      ["What format is the file?", "M4A on iPhone and Safari, WebM on most other browsers. Both play on phones and in common players."],
      ["Are my recordings stored online?", "No. They stay in this browser tab on your device until you download them."],
      ["Can I record a long lecture?", "Yes. Keep the tab open and the screen awake; there is no time limit."],
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    category: "PDF",
    title: "Compress PDF Online Free: Reduce PDF File Size",
    description: "Make a PDF smaller for email, WhatsApp or upload forms. Pick light, medium or strong compression and see the size before and after. Free, no upload, no watermark.",
    intro: "Shrink scanned documents and photo-heavy PDFs so they fit upload limits, without sending them anywhere.",
    steps: ["Choose a PDF.", "Pick light, medium or strong compression.", "Compare the sizes and download the smaller file."],
    about: {
      heading: "How much smaller will it get?",
      body: [
        "Scans and PDFs made from phone photos often shrink by 50 to 90%, because each page is saved again as a lighter image. Medium is a good balance; Strong suits upload forms with a strict limit such as 1 or 2 MB.",
        "Because pages become images, text in the compressed file cannot be selected or searched. PDFs that are mostly typed text are already small, and compressing them may make them bigger; the tool tells you when that happens.",
      ],
    },
    faq: [PRIVATE, ["Will the quality drop?", "A little. Light keeps text crisp for printing, Strong is fine for reading on screen."], ["Can I compress a PDF to under 1 MB?", "Usually yes for scans of up to about 10 pages. Try Strong, and split very long files first."]],
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    category: "PDF",
    title: "Rotate PDF Pages Online Free: Fix Sideways Scans",
    description: "Rotate single pages or the whole PDF left or right and save it. See every page as a thumbnail, fix upside-down scans in a tap. Free, private and no upload.",
    intro: "Turn sideways or upside-down pages the right way round, one page at a time or all together.",
    steps: ["Choose a PDF.", "Tap the arrows under each page, or rotate all pages at once.", "Download the fixed PDF."],
    about: {
      heading: "Rotation that sticks",
      body: [
        "The rotation is saved inside the PDF, so the pages open the right way in every reader, on phones and when printed.",
        "Pages are not re-compressed, so quality and file size stay the same.",
      ],
    },
    faq: [PRIVATE, ["Can I rotate only some pages?", "Yes. Each page has its own buttons. Pages you leave alone stay as they are."], ["Does it change the quality?", "No. Only the page orientation changes."]],
  },
  {
    slug: "add-page-numbers-to-pdf",
    name: "Add Page Numbers to PDF",
    category: "PDF",
    title: "Add Page Numbers to PDF Online Free",
    description: "Number the pages of a PDF in the corner you choose, as 1, Page 1 of 10 or 1 / 10. Skip the cover, pick the starting number and text size. Free and private.",
    intro: "Give reports, theses and handouts proper page numbers in a few seconds.",
    steps: ["Choose a PDF.", "Pick the position, format and size.", "Press Add page numbers to download the numbered PDF."],
    about: {
      heading: "Common setups",
      body: [
        "For a thesis or report with a cover, tick the option to leave the first page unnumbered, so numbering starts on the second page. Bottom center is the most common position; bottom right suits documents that are printed and bound on the left.",
        "Merging chapters first? Use Merge PDF, then add numbers once to the combined file so they run in order.",
      ],
    },
    faq: [PRIVATE, ["Can numbering start at a number other than 1?", "Yes. Set the first number, for example 5 if the file continues an earlier document."], ["Will numbers cover my text?", "They sit about 1 cm from the edge. If a page has content there, try another corner."]],
  },
  {
    slug: "watermark-pdf",
    name: "Watermark PDF",
    category: "PDF",
    title: "Add Watermark to PDF Online Free: Text Watermark",
    description: "Stamp a text watermark such as CONFIDENTIAL, DRAFT or your name across every page of a PDF. Choose diagonal or straight, color, size and opacity, with a live preview.",
    intro: "Mark documents as drafts or confidential, or protect your work with your name, before you share them.",
    steps: ["Choose a PDF.", "Type the watermark and adjust color, size and opacity.", "Check the preview and download."],
    about: {
      heading: "Making a watermark that works",
      body: [
        "An opacity of 15 to 25% keeps the text readable underneath while the watermark stays obvious. Diagonal watermarks are harder to crop out of a screenshot.",
        "A watermark discourages copying but does not lock the file. For sensitive documents, also share them only with the people who need them.",
      ],
    },
    faq: [PRIVATE, ["Can I use my logo?", "This tool adds text. Type your name or brand instead of an image."], ["Which characters can I use?", "Latin letters, numbers and common symbols. Emoji and non-Latin scripts are not supported by the built-in font."]],
  },
  {
    slug: "qr-code-scanner",
    name: "QR Code Scanner",
    category: "Images",
    title: "QR Code Scanner Online: Scan with Camera or Image",
    description: "Scan QR codes with your phone or laptop camera, or from a picture or screenshot. Open links safely, copy text and read Wi-Fi passwords. Free and nothing is uploaded.",
    intro: "Read any QR code in your browser: point the camera at it, or upload a screenshot someone sent you.",
    steps: ["Press Scan with camera and allow access, or choose Scan a picture.", "Hold the code inside the frame.", "Copy the result, open the link or copy the Wi-Fi password."],
    about: {
      heading: "Scan safely",
      body: [
        "Before opening a link, check the address shown on the button. Fake QR stickers on posters, parking meters and restaurant tables are a common way to send people to scam payment pages.",
        "Wi-Fi QR codes show the network name and password, so you can type them in on a device that cannot scan.",
      ],
    },
    faq: [
      ["Is the camera image uploaded?", "No. Scanning happens on your device and nothing is saved."],
      ["Can it read a QR code in a screenshot?", "Yes. Choose Scan a picture and pick the screenshot from your gallery."],
      ["Does it read barcodes too?", "It is made for QR codes. Most product barcodes are not supported."],
    ],
  },
  {
    slug: "photo-editor",
    name: "Photo Editor",
    category: "Images",
    title: "Free Online Photo Editor: Crop, Rotate, Filters",
    description: "Edit photos in your browser: crop to 1:1, 4:5 or 16:9, rotate, flip, adjust brightness, contrast and saturation, and apply filters. Full resolution, no upload.",
    intro: "Quick fixes without installing an app: crop for Instagram, straighten colors and add a filter.",
    steps: ["Choose a photo.", "Drag the crop box and pick a shape, rotate or flip.", "Adjust the sliders or tap a filter, then download."],
    about: {
      heading: "Crop sizes for social media",
      body: [
        "1:1 is the classic square post. 4:5 is the tallest portrait Instagram shows in the feed, so it takes up the most space on screen. 16:9 fits YouTube thumbnails and landscape videos, and 9:16 fits Stories, Reels and TikTok.",
        "The download keeps the full resolution of the area you cropped (up to 16 megapixels, the most phone browsers allow), so quality is not lost by editing here.",
      ],
    },
    faq: [
      ["Is my photo uploaded?", "No. All editing happens in your browser on your own device."],
      ["Does it reduce quality?", "No. The full resolution of the cropped area is kept. Save as PNG for no compression at all."],
      ["Can I undo?", "Press Reset all to go back to the original, or move any slider back."],
    ],
  },
  {
    slug: "invoice-generator",
    name: "Invoice Generator",
    category: "Money",
    title: "Free Invoice Generator: Create a PDF Invoice Online",
    description: "Make a professional PDF invoice in a minute: your details, client, items, tax and discount, in rupiah, dollars or 9 other currencies. Saved in your browser, no sign-up.",
    intro: "Freelancers and small shops can send a clean invoice without accounting software.",
    steps: ["Fill in your details and the client's.", "Add the items, quantity and price, plus tax or discount.", "Download the PDF and send it to your client."],
    about: {
      heading: "What to put on an invoice",
      body: [
        "Always include a unique invoice number, the date, a due date, clear item descriptions and how to pay you, such as your bank name, account name and number. That avoids most payment delays.",
        "Your draft is kept in this browser, so next time you only change the client, items and number. Discounts are taken off before tax is added.",
      ],
    },
    faq: [
      ["Is my data stored on a server?", "No. The invoice is kept only in this browser on your device, and the PDF is created there."],
      ["Can I add VAT or PPN?", "Yes. Enter the rate in Tax %, for example 11 for Indonesian PPN."],
      ["Can I add my logo?", "Not yet. Put your business name in the From field; it appears at the top left of the PDF."],
    ],
  },
];
