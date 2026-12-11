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
];
