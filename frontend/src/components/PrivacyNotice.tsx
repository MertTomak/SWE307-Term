/**
 * KVKK Art. 10 privacy notice shown on the Register page (NFR-06, 5.8.5.5).
 * Facts below are taken from 5.8.5.5, 5.4 NFR-07 and 5.2 (S7). The university has not answered the
 * questions of H29 yet (SEC-O2 contact, SEC-O3 wording), so the notice names the controller by its role and
 * says that the text is not reviewed, instead of showing [TBD] to users (5.12 observation O-02).
 * Replace only the text when the answer comes, keep this component.
 * Plain JSX text only, no dangerouslySetInnerHTML (5.8.5.2, A05).
 */
export function PrivacyNotice({ id }: { id?: string }) {
  return (
    <section id={id} className="privacy-notice" aria-labelledby="privacy-notice-title">
      <h2 id="privacy-notice-title">Privacy notice (KVKK)</h2>
      <p className="privacy-draft">Written by the project team for the pilot. The university's data protection office has not reviewed it yet.</p>
      <dl>
        <dt>Data controller</dt>
        <dd>The university that runs CampusSlot, through its data protection office.</dd>

        <dt>What we store</dt>
        <dd>Your full name, e-mail address, role and password (only as a secure hash). When you use the system: your reservations, check-ins, no-show records, penalties and in-app notifications.</dd>

        <dt>Why</dt>
        <dd>To let you reserve campus rooms, labs and equipment, to check you in at the door, and to apply the campus reservation rules (for example the no-show penalty).</dd>

        <dt>Who sees it</dt>
        <dd>You, and the resource administrators, who need it to approve equipment requests and apply penalties. Other users never see your name.</dd>

        <dt>Your rights</dt>
        <dd>You can see your data in the app (profile, reservations, notifications). To ask for a correction or deletion, e-mail the resource administrator; you get an answer within 30 days.</dd>
      </dl>
    </section>
  )
}
