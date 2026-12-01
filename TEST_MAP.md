# Test Map

This document is the living test-design map for `MD_Editor`.

It is meant to support:

- release stabilization
- Playwright end-to-end tests
- manual exploratory sessions
- future feature planning

The goal is not to prove the absence of bugs.

The goal is to protect the most important promises of the product.

## Critical

- Startup language matches default document
- Visual editor, Markdown, and preview stay aligned for normal typing
- Markdown edits rebuild the visual editor correctly for basic structures
- Preview renders the same document structure without leaking editor-only wrappers
- Unsaved changes trigger warning on tab/window close
- `Ctrl/Cmd + S` opens a single save flow, with no duplicate fallback
- `Ctrl/Cmd + Shift + S` always opens the save-copy picker when supported
- `Close document` warns if the latest version is not saved and always leaves a blank sheet
- Every new launch shows the welcome document with the current shortcut table, also for users who already saw it; a refresh after `Close document` stays blank
- Opening a file asks about unsaved changes once, also in browsers without the File System Access API
- Saving asks before overwriting a file changed by another program since it was opened
- Device memory is off by default and writes nothing to IndexedDB until the user confirms the shared-computer warning
- `Clear local data` deletes the device memory database and turns the memory off
- `Clear local data` never deletes original files
- The preview copy in `/dev/` keeps its own preferences, drafts, and device memory; `Clear local data` in the published app also clears the preview, not the other way round
- Each service worker deletes only the old caches of its own copy and never answers with another copy's cache
- PWA window title shows document name, clean/modified state, length, and caret position without modifying document content
- Desktop view-mode controls show paired, visual-only, Markdown-only, preview-only, and full layouts
- Caret sync transfers focus between Visual editor and Markdown in full, paired, and single-pane modes without changing document content or dirty state
- Open existing `.md` and preserve content correctly
- Open readable non-Markdown text files such as `.txt`, `.json`, and `.yaml`
- Files opened from the system (double click) arrive through `launchQueue`; every Markdown extension (`.mkd`, `.mdown`, `.mdtext`…) and `.text` is listed in the manifest, in the Open dialog, and for relative links
- The welcome document explains how to open a file without an extension
- Save edited `.md` and reopen with the same content
- Relative local images render when the project folder is linked
- Relative local Markdown links open inside the editor
- Unsafe inline HTML such as `<script>` stays inert and is rendered as text
- Standard CommonMark/GFM documents render like other Markdown viewers (paragraphs, emphasis, fences, nested lists, tables, links)
- Visual edits re-serialize only the edited blocks; untouched Markdown stays byte-identical
- Toggling a task checkbox changes only its `[ ]` / `[x]` marker
- Dangerous link schemes such as `javascript:` are neutralized or treated as plain text
- Arabic and Hebrew blocks run right to left and Latin blocks left to right in the visual editor and the preview; the saved Markdown gets no direction markup
- Code, inline code, and formulas stay left to right inside right-to-left text
- Chinese, Japanese, and Korean documents get the matching `lang`; front matter `lang` and `dir` override detection
- A Chinese, Japanese, or Korean paragraph inside a document in another language gets its own `lang`; kanji-only text in a Japanese document keeps the document language
- The welcome document (IT/EN) shows an example in every language with the right direction and language
- A line break between Chinese or Japanese characters adds no space; bold and italic work next to CJK punctuation
- Enter that confirms an input-method candidate does not split list items; undo skips half-composed text
- Find/Replace matches Arabic and Hebrew without vowel marks, decomposed text, and keeps offsets after `İ` when ignoring case
- Caret sync keeps its place in multi-line Chinese paragraphs and in Arabic text after emoji
- RTF export marks right-to-left paragraphs; print keeps the document language and direction
- A direction declared in the front matter applies to list items, nested paragraphs, cells, and RTF paragraphs too
- Ignoring case, `i` and `istanbul` find `İ`; `क` is found inside the Devanagari syllable `कि`

## Important

- Default language follows browser/system language
- Default document text matches the active language
- Changing language on the initial screen updates the initial document too
- A language change in one window updates the other windows of the app, menus and untouched welcome document included, also after a reload
- Refreshing the page restores the current per-tab draft from `sessionStorage`, with the document name and saved state
- With device memory on, restarting the app restores the unsaved draft and offers to reconnect it to its file
- Recent files reopen from the Recent dialog; dropped files keep their handle in Chromium
- Bold updates visual editor, Markdown, and preview coherently
- Italic updates visual editor, Markdown, and preview coherently
- Strikethrough toggles on and off
- Task list Markdown renders as interactive checkboxes in visual editor
- Toggling a task checkbox updates Markdown and preview coherently
- Task list can be created from selected visual blocks through the toolbar
- The whole current ordered list can become a task list from a single cursor position
- Clicking task text keeps it editable instead of toggling the checkbox
- A current task list can become bullets or numbered list without losing items
- A standard Markdown table can be created from toolbar prompts
- Table editing stays aligned between visual editor, Markdown, and preview
- Table keyboard navigation does not create accidental rows
- Block commands are disabled when the cursor is inside a table cell
- Invalid Markdown tables fall back to plain text with a clear status message
- Code blocks can be created with an optional fence language
- Pressing `Enter` inside a code block keeps visual editor, Markdown, and preview aligned
- Double `Enter` at the end of a code block exits to a normal paragraph
- Fenced code blocks with supported languages are syntax-highlighted in visual editor and preview while preserving Markdown source
- `RTF` export keeps syntax-highlighted code blocks as plain monospace text without Prism token markup
- Inline LaTeX math written as `$ ... $` or `\( ... \)` renders in visual editor and preview while preserving its delimiter style
- Display LaTeX math written as `$$ ... $$` or `\[ ... \]` renders in visual editor and preview while preserving its delimiter style
- LaTeX delimiters inside fenced or inline code remain inert text; escaped dollars and ordinary currency are not treated as math
- `RTF` export preserves LaTeX formulas as source text instead of native equation objects
- `H4-H6` render and round-trip correctly
- Nested lists stay aligned between visual editor, Markdown, and preview
- Nested list indent/outdent works from the visual editor with buttons and Tab/Shift+Tab
- Nested blockquotes stay aligned between visual editor, Markdown, and preview
- Reference-style links resolve in preview and keep their definitions
- Paragraph toggles correctly from headings, code blocks, and list items
- `H1/H2/H3` work on single-block selections
- Bullet list toggles on/off
- Ordered list toggles on/off
- Switching bullet list to ordered list keeps a valid structure
- Paste into the visual editor re-normalizes and keeps views aligned
- `Ctrl/Cmd + P` opens a printable rendered preview
- Keyboard shortcuts work on desktop without corrupting content
- Shortcuts follow Word/Google Docs (Ctrl+O open, Ctrl+U underline as `<u>`, Ctrl+K link, Ctrl+Alt+0-8 paragraph styles, Ctrl+Shift+7/8/9 lists) in the visual editor and in the Markdown panel
- Shortcuts match the physical key (any keyboard layout) and leave AltGr characters alone
- `Ctrl/Cmd + /` lists every shortcut; the welcome document table is generated from the same list
- Closing and reopening restores the per-tab draft correctly
- `Clear local data` resets local/session state and returns to the initial screen
- Local object URLs are revoked when closing the document or clearing local data

## Useful

- Symbol picker inserts the selected symbol at the cursor
- Symbol picker search works in both Italian and English
- Language switch updates visible UI strings live
- Mobile mode switches correctly between Visual/Markdown/Preview
- `Write`, `Preview`, and `All` use the expected layout width
- Build badge is visible and changes with releases
- PWA shell loads correctly and updates through the service worker
- PWA shell caches vendored KaTeX CSS, JS, and fonts for offline math rendering
- PWA shell caches vendored PrismJS assets for offline syntax highlighting
- PWA shell caches vendored markdown-it, footnote plugin, and DOMPurify assets for offline rendering
- UTF-16 (BOM), Windows-1252, and CRLF files open correctly; CRLF files are saved back with CRLF
- Mermaid preview SVGs use their own ids, and invalid diagrams leave no nodes outside the editor
- Raw HTML in Markdown documents is sanitized; non-Markdown text files show markup as text
- GitHub alerts, footnotes, and front matter render and survive visual edits
- App start works both on GitHub Pages and on a local static server
- README screenshot and repository links stay valid
- Save-as suggested location behaves coherently with linked-folder state
- Resetting privacy returns language, view mode, and the default document to a clean state
- Symbol dialog closes with `Escape` and backdrop click
- Link insertion dialog creates a valid link without corrupting the selection
- Emptying the visual editor leaves clean empty Markdown and restores the placeholder
- Pasting dirty HTML from rich editors degrades gracefully to stable Markdown/text

## Exploratory

- Save into `Documents`, then try to link `Documents`
- Open a file without a linked folder, then link the folder later
- Rapid switching between list, heading, and paragraph commands
- Repeated language switching with a draft already open
- Open multiple tabs with different drafts
- Close app window, browser tab, and browser refresh in different states
- Compare installed PWA behavior with normal browser-tab behavior
- Paste large text blocks into the visual editor
- Edit mixed Markdown structures manually in the Markdown panel
- Browser-blocked popup behavior for print or save flows
- Delete/backspace flows after exiting a nested task list back to the parent list
- Repeated `Enter` / `Delete` / `Backspace` around nested bullets, numbering, and tasks
- Rich paste from office tools or web pages with spans, inline styles, and tables
- Very large pasted images or `data:` URLs inside Markdown
- Potential focus drift when the visual editor re-renders after rapid Markdown edits

## Product decisions to clarify

- Should `Open .md` and `Download .md` be disabled until a project folder is chosen?
- Is `Documents` an acceptable default save location if it cannot be linked as a project folder?
- Is the project folder a required part of the workflow or only an optional enhancement?
- Should printing remain a two-step flow by design?
- Should complex multi-line structural edits stay unsupported in visual mode, or should they become a future feature?

## Known gaps to turn into future regression tests

- Manual-selection edge cases around list-to-heading transforms may still exist and should be explored further
- Additional mixed-selection edge cases should be explored beyond the current guardrail behavior
- Multi-cell inline formatting inside tables should be explored beyond the current v1 behavior
- Nested-list delete/backspace behavior still needs a small family of regressions around `DEL` and `Backspace`
- Visual/Markdown/preview alignment after rich-text paste should be hardened with explicit regression tests
- Security-oriented regressions for unsafe HTML and dangerous link schemes should be added explicitly
- Additional LaTeX delimiter edge cases should be explored, especially mixed inline math with links/emphasis

## Tables v1

- Standard Markdown table syntax only
- Header row + separator row are required in Markdown
- Toolbar insertion asks for column count and data-row count
- Header cells start empty
- Direct cell editing is allowed in the visual editor
- `Tab`, `Shift+Tab`, and `Enter` navigate inside the table without creating rows automatically
- `Shift+Enter` is normalized as plain text, not HTML
- Inline styles are allowed in cells
- Block commands are disabled inside tables
- Images and lists inside table cells are out of scope for v1
- Invalid tables are shown as plain text with a status warning

## First Playwright targets

- Startup language matches default document
- Changing language on the initial screen updates the default document
- Bold syncs visual editor, Markdown, and preview
- Strikethrough toggles on and off
- Unordered and ordered lists toggle correctly
- Unsaved changes warn on close
- Save-as cancel does not trigger a fallback download
- Linked local Markdown files open from preview clicks
- In-document `#fragment` links scroll to stable heading IDs without opening another page
- Local images render after the project folder is linked
- Task list rendering, toggle, and toolbar creation
