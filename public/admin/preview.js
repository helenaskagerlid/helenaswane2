// Förhandsvisningar i CMS:et så att det ser ut som på sajten.
// createClass och h kommer från decap-cms.js.

// Delar upp en text i stycken vid tomma rader, som på sajten
const paragraphs = (text) =>
  (text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const assetUrl = (getAsset, path) => (path ? getAsset(path).toString() : null);

// Samma textformatering som src/utils/richText.ts (fetstil, kursiv, punktlistor)
const escapeHtml = (text) =>
  text.replace(/&(?!(?:amp|lt|gt);)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (text) =>
  escapeHtml(text)
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
    .replace(/\\(&lt;|&gt;)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/(^|\W)_(.+?)_(?=\W|$)/g, "$1<em>$2</em>")
    .replace(/\n/g, "<br />");
const isListItem = (line) => /^\s*[-*]\s+/.test(line);
const renderBlock = (block) => {
  const runs = [];
  for (const line of block.split("\n")) {
    const list = isListItem(line);
    const last = runs[runs.length - 1];
    if (last && last.list === list) last.lines.push(line);
    else runs.push({ list, lines: [line] });
  }
  return runs
    .map(({ list, lines }) =>
      list
        ? `<ul>${lines
            .map((line) => `<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`)
            .join("")}</ul>`
        : `<p>${inline(lines.join("\n"))}</p>`
    )
    .join("");
};
const richText = (text) =>
  (text || "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map(renderBlock)
    .join("")
    .replace(/<\/ul><ul>/g, "")
    .replace(
      /<p>((?:(?!<\/p>).)*:)<\/p><ul>((?:(?!<\/ul>).)*)<\/ul>/g,
      '<div class="list-box"><p class="list-title">$1</p><ul>$2</ul></div>'
    );
const richDiv = (text) =>
  h("div", { className: "rich-text", dangerouslySetInnerHTML: { __html: richText(text) } });

const BlogPreview = createClass({
  render() {
    const { entry, getAsset, widgetFor } = this.props;
    const data = entry.get("data");
    const pubDate = data.get("pubDate");
    const date = pubDate
      ? new Intl.DateTimeFormat("sv-SE", { dateStyle: "long" }).format(
          new Date(pubDate)
        )
      : "";
    const image = assetUrl(getAsset, data.get("image"));

    return h(
      "article",
      { className: "post" },
      h(
        "header",
        { className: "post-header" },
        h("time", { className: "post-date" }, date),
        h("h1", { className: "post-title" }, data.get("title"))
      ),
      image &&
        h("img", {
          className: "post-hero",
          src: image,
          alt: data.get("imageAlt") || "",
        }),
      h("div", { className: "post-body" }, widgetFor("body"))
    );
  },
});

const ContactPreview = createClass({
  render() {
    const { entry, getAsset } = this.props;
    const get = (...path) => entry.getIn(["data", ...path]);
    const divider = assetUrl(getAsset, get("divider", "image"));

    return h(
      "div",
      { className: "contact-page" },
      h(
        "section",
        { className: "contact-section" },
        h("h2", { className: "contact-heading" }, get("intro", "heading")),
        ...paragraphs(get("intro", "text")).map((p) => h("p", {}, p)),
        h(
          "div",
          { className: "form-placeholder" },
          h("div", { className: "field" }, "Ditt namn"),
          h("div", { className: "field" }, "Din e-post"),
          h("div", { className: "field tall" }, "Ditt meddelande"),
          h("span", { className: "pill-button right" }, "Skicka")
        )
      ),
      divider &&
        h(
          "div",
          { className: "section-divider" },
          h("img", { className: "divider-img", src: divider, alt: "" })
        ),
      h(
        "section",
        { className: "inner-power-section" },
        h("h2", { className: "contact-heading" }, get("innerPower", "heading")),
        get("innerPower", "lead") &&
          h("p", { className: "lead" }, get("innerPower", "lead")),
        ...paragraphs(get("innerPower", "text")).map((p) => h("p", {}, p)),
        get("innerPower", "closing") &&
          h("p", { className: "cursive-text" }, get("innerPower", "closing")),
        h("span", { className: "pill-button" }, get("innerPower", "buttonText"))
      )
    );
  },
});

const HomePreview = createClass({
  render() {
    const { entry, getAsset } = this.props;
    const get = (...path) => entry.getIn(["data", ...path]);
    const items = get("testimonials", "items");

    return h(
      "div",
      {},
      h(
        "div",
        { className: "hero" },
        h("img", {
          className: "hero-img",
          src: assetUrl(getAsset, get("hero", "image")),
          alt: "",
        }),
        h("h1", { className: "hero-heading" }, get("hero", "heading"))
      ),
      h(
        "section",
        { className: "tc-wrapper" },
        h("img", {
          className: "tc-img",
          src: assetUrl(getAsset, get("coaching", "image")),
          alt: get("coaching", "imageAlt") || "",
        }),
        h(
          "div",
          { className: "text-wrapper" },
          h("h2", { className: "tc-heading" }, get("coaching", "heading")),
          get("coaching", "subheading") &&
            h("h3", { className: "tc-subheading" }, get("coaching", "subheading")),
          h(
            "div",
            { className: "tc-text" },
            ...paragraphs(get("coaching", "text")).map((p) => h("p", {}, p)),
            get("coaching", "closing") &&
              h("p", { className: "italic-text" }, get("coaching", "closing"))
          ),
          h("span", { className: "book-btn" }, get("coaching", "buttonText"))
        )
      ),
      h(
        "section",
        { className: "testimonial-section" },
        h("h2", { className: "testimonial-heading" }, get("testimonials", "heading")),
        get("testimonials", "subheading") &&
          h(
            "p",
            { className: "testimonial-subheading" },
            get("testimonials", "subheading")
          ),
        h("img", {
          className: "testimonial-img",
          src: assetUrl(getAsset, get("testimonials", "image")),
          alt: get("testimonials", "imageAlt") || "",
        }),
        h(
          "p",
          { className: "preview-note" },
          "På sajten visas omdömena ett i taget i ett bildspel."
        ),
        ...(items ? items.toJS() : []).map(({ quote, name }) =>
          h("div", { className: "slide" }, ...paragraphs(quote).map((p) => h("p", {}, p)), h("span", {}, "- " + name))
        )
      )
    );
  },
});

// Samma hjärtan som i src/pages/transformativcoaching.astro
const HEARTS = {
  outline: {
    viewBox: "-205 107 410 448",
    width: 29,
    height: 32,
    d: "M0 540C-110 440 -190 345 -190 248C-190 170 -145 122 -87 122C-40 122 -5 150 0 205C5 150 40 122 87 122C145 122 190 170 190 248C190 345 110 440 0 540Z",
  },
  filled: {
    viewBox: "-135 210 270 312",
    width: 22,
    height: 25,
    d: "M0 515C-10 470 -30 435 -68 390C-105 345 -129 318 -129 283C-129 243 -102 217 -68 217C-36 217 -12 240 0 280C12 240 36 217 68 217C102 217 129 243 129 283C129 318 105 345 68 390C30 435 10 470 0 515Z",
  },
};

const CoachingPreview = createClass({
  render() {
    const { entry, getAsset } = this.props;
    const get = (...path) => entry.getIn(["data", ...path]);
    const toJS = (value) => (value && value.toJS ? value.toJS() : value || []);
    const buttonText = get("buttonText");
    const bookDivider = () =>
      h("div", { className: "book-divider" }, h("span", { className: "book-button" }, buttonText));
    const faqItems = toJS(get("faq", "items"));
    const half = Math.ceil(faqItems.length / 2);
    const faqColumns = [faqItems.slice(0, half), faqItems.slice(half)];
    const faqImage = assetUrl(getAsset, get("faq", "image"));

    return h(
      "div",
      { className: "tc-page" },
      h(
        "section",
        { className: "tc-hero" },
        h(
          "div",
          { className: "hero-inner" },
          h(
            "div",
            { className: "hero-text" },
            get("hero", "quote") ? h("span", { className: "big-quote" }) : null,
            h("h1", { className: "tc-hero-heading" }, get("hero", "heading")),
            get("hero", "quote") &&
              h(
                "div",
                { className: "quote-wrap" },
                h("p", { className: "tc-hero-quote" }, get("hero", "quote"))
              )
          ),
          h(
            "div",
            { className: "tc-hero-frame" },
            h("img", {
              className: "tc-hero-img",
              src: assetUrl(getAsset, get("hero", "image")),
              alt: get("hero", "imageAlt") || "",
            })
          )
        )
      ),
      ...toJS(get("sections")).flatMap((section) => [
        h(
          "section",
          {
            className:
              "tc-section placement-" + (section.placement || "center") + (section.image ? " has-image" : section.drawing ? " has-drawing" : ""),
          },
          section.image &&
            h(
              "div",
              { className: "section-image" },
              h("img", { src: assetUrl(getAsset, section.image), alt: section.imageAlt || "" })
            ),
          section.drawing &&
            !section.image &&
            h(
              "div",
              { className: "section-drawing" },
              h("img", { src: assetUrl(getAsset, section.drawing), alt: "" })
            ),
          h(
            "div",
            { className: "section-text" },
            h("h2", { className: "section-heading" }, section.heading),
            richDiv(section.text)
          )
        ),
        section.showHeart && !section.showButton
          ? h(
              "div",
              { className: "heart-divider" },
              h(
                "svg",
                {
                  className: section.heartStyle || "outline",
                  viewBox: HEARTS[section.heartStyle || "outline"].viewBox,
                  width: HEARTS[section.heartStyle || "outline"].width,
                  height: HEARTS[section.heartStyle || "outline"].height,
                },
                h("path", { d: HEARTS[section.heartStyle || "outline"].d })
              )
            )
          : null,
        section.showButton ? bookDivider() : null,
      ]),
      h(
        "section",
        { className: "faq-section" },
        faqImage && h("img", { className: "faq-bg", src: faqImage, alt: "" }),
        h(
          "div",
          { className: "faq-inner" },
          h("h2", { className: "section-heading" }, get("faq", "heading")),
          h(
            "div",
            { className: "faq-list" },
            ...faqColumns.map((items, col) =>
              h(
                "div",
                { className: "faq-column" },
                ...items.map((item, row) =>
                  h(
                    "details",
                    {
                      className:
                        "faq-item" +
                        (row % 2 ? " bright" : "") +
                        ((col * half + row) % 2 ? " bright-mobile" : ""),
                      open: true,
                    },
                    h("summary", {}, item.question),
                    richDiv(item.answer)
                  )
                )
              )
            )
          )
        )
      ),
      h(
        "section",
        { className: "stories-section" },
        h(
          "div",
          { className: "stories-header" },
          h("h2", { className: "section-heading" }, get("stories", "heading")),
          get("stories", "subheading") &&
            h("p", { className: "stories-subheading" }, get("stories", "subheading"))
        ),
        h(
          "div",
          { className: "stories-grid" },
          ...toJS(get("stories", "items")).map((story) =>
            h(
              "figure",
              { className: "story" },
              h("img", { className: "story-bubble", src: "/pratbubbla-hjarta.png", alt: "" }),
              h("h3", { className: "story-title" }, story.title),
              h("blockquote", {}, ...paragraphs(story.quote || "").map((p) => h("p", {}, p))),
              h("figcaption", {}, "~ " + (story.name || ""))
            )
          )
        ),
        bookDivider()
      )
    );
  },
});

// Samma uppmärkning som src/pages/ommig.astro
const AboutPreview = createClass({
  render() {
    const { entry, getAsset } = this.props;
    const get = (...path) => entry.getIn(["data", ...path]);
    const toJS = (value) => (value && value.toJS ? value.toJS() : value || []);
    const img = (className, ...path) => {
      const src = assetUrl(getAsset, get(...path));
      return src ? h("img", { className, src, alt: "" }) : null;
    };
    const heading = (tag, section) => h(tag, { className: "about-heading" }, get(section, "heading"));
    const subheading = (section) =>
      get(section, "subheading")
        ? h("p", { className: "about-subheading" }, get(section, "subheading"))
        : null;

    return h(
      "div",
      { className: "about-page" },
      h(
        "section",
        { className: "about-section" },
        heading("h1", "about"),
        h(
          "div",
          { className: "about-box" },
          h(
            "div",
            { className: "about-portrait" },
            img("about-photo", "about", "image"),
            h("img", { className: "about-ring", src: "/ram-skimmer.png", alt: "" })
          ),
          img("about-fairy", "about", "drawing"),
          h("p", { className: "about-intro" }, get("about", "intro")),
          h("div", {
            className: "about-text",
            dangerouslySetInnerHTML: { __html: richText(get("about", "text")) },
          })
        )
      ),
      h(
        "section",
        { className: "voices-section middle soft-edges equal" },
        h(
          "div",
          { className: "voices-header" },
          h("h2", { className: "voices-heading" }, get("voices", "heading")),
          get("voices", "subheading")
            ? h("p", { className: "voices-subheading" }, get("voices", "subheading"))
            : null
        ),
        h(
          "div",
          { className: "voices-band" },
          img("voices-bg", "voices", "image"),
          h(
            "div",
            { className: "voices-grid" },
            ...toJS(get("voices", "items")).map((voice) =>
              h(
                "figure",
                { className: "voice" },
                h("blockquote", {}, "\u201C" + (voice.quote || "") + "\u201D"),
                h("figcaption", {}, voice.name)
              )
            )
          )
        )
      ),
      h(
        "section",
        { className: "education-section" },
        h(
          "div",
          { className: "education-header" },
          heading("h2", "education"),
          subheading("education")
        ),
        h(
          "div",
          { className: "education-frame" },
          h(
            "ul",
            { className: "education-list" },
            ...toJS(get("education", "items")).map((item) => h("li", {}, item))
          ),
          img("education-flower", "education", "drawing")
        ),
        h("div", { className: "about-divider" }, h("img", { src: "/hjarta-guld.png", alt: "" }))
      )
    );
  },
});

// Samma uppmärkning som SignUpSection.astro, inklusive Mailchimp-formuläret
const mailchimpField = (label, type) =>
  h(
    "div",
    { className: "mc-field-group" },
    h("label", {}, label + " ", h("span", { className: "asterisk" }, "*")),
    h("input", { type, className: "required", disabled: true })
  );

const NewsletterPreview = createClass({
  render() {
    const { entry, getAsset } = this.props;
    const get = (...path) => entry.getIn(["data", ...path]);
    const backgrounds = [
      ["Startsidan", get("backgrounds", "home")],
      ["Kontaktsidan", get("backgrounds", "contact")],
    ];
    const text = paragraphs(get("text")).flatMap((p, i) =>
      i > 0 ? [h("br"), h("br"), p] : [p]
    );

    return h(
      "div",
      {},
      ...backgrounds.flatMap(([label, image]) => [
        h("p", { className: "sign-up-label" }, label),
        h(
          "section",
          {
            className: "sign-up-section",
            style: {
              backgroundImage: image
                ? `url("${assetUrl(getAsset, image)}")`
                : "none",
            },
          },
          h(
            "div",
            { className: "sign-up-box" },
            h(
              "div",
              { className: "sign-up-wrapper" },
              h("h2", { className: "sign-up-heading" }, get("heading")),
              h("h2", { className: "sign-up-heading-2" }, get("subheading")),
              get("tagline") &&
                h("p", { className: "cursive-text" }, get("tagline")),
              h("p", { className: "sign-up-text" }, ...text)
            ),
            h(
              "div",
              { id: "mc_embed_shell" },
              h(
                "div",
                { id: "mc_embed_signup" },
                h(
                  "form",
                  { className: "validate", onSubmit: (e) => e.preventDefault() },
                  h(
                    "div",
                    { id: "mc_embed_signup_scroll" },
                    h("h2", {}, get("boxHeading")),
                    h(
                      "div",
                      { className: "indicates-required" },
                      h("span", { className: "asterisk" }, "*"),
                      " obligatoriskt att fylla i"
                    ),
                    mailchimpField("Namn", "text"),
                    mailchimpField("Din mailadress", "email"),
                    h(
                      "div",
                      { className: "optionalParent" },
                      h(
                        "div",
                        { className: "clear foot" },
                        h("input", {
                          type: "button",
                          className: "button",
                          value: "Skicka",
                        })
                      )
                    )
                  )
                )
              )
            )
          )
        ),
      ])
    );
  },
});

CMS.registerPreviewStyle(
  "https://cdn-images.mailchimp.com/embedcode/classic-061523.css"
);
CMS.registerPreviewStyle(
  "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300..600;1,300..600&family=Montserrat:wght@300;400;600&family=Parisienne&display=swap"
);
CMS.registerPreviewStyle(
  "https://fonts.googleapis.com/css2?family=Noto+Serif+Ethiopic:wdth@75..100&display=swap"
);
CMS.registerPreviewStyle("/admin/preview.css");
CMS.registerPreviewTemplate("blog", BlogPreview);
CMS.registerPreviewTemplate("startsida", HomePreview);
CMS.registerPreviewTemplate("transformativcoaching", CoachingPreview);
CMS.registerPreviewTemplate("ommig", AboutPreview);
CMS.registerPreviewTemplate("kontakt", ContactPreview);
CMS.registerPreviewTemplate("nyhetsbrev", NewsletterPreview);
