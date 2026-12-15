/**
 * Dot-to-Dot Reward Chart: Perspective Behavioral Health
 *
 * Serves one page (Index.html, a copy of the repository's dot-to-dot.html) where a parent or clinician builds a
 * printable dot-to-dot reward chart. Everything happens in the browser:
 * the child's name, behaviors and any photo are never sent to this
 * script, saved, or logged. There are no server functions on purpose.
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Dot-to-Dot Reward Chart')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
