import { useState } from 'react'
import Icon from '../components/Icon'
import { github } from '../utils/icons'

const email = 'samsonpmate@gmail.com'

// Icon paths from Bootstrap Icons (MIT)
const links = [
  {
    label: 'GitHub',
    href: 'https://github.com/SamsonMate',
    icon: github,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/SamsonMate',
    icon: 'M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z',
  },
]
const envelope = 'M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z'

function Contact() {
  const [copyLabel, setCopyLabel] = useState('Copy address')
  const copy = () => navigator.clipboard.writeText(email).then(
    () => setCopyLabel('Copied!'),
    () => setCopyLabel('Copy failed'),
  )

  return (
    <>
      <h2>Contact</h2>
      <ul className="contact-list">
        {links.map(({ label, href, icon }) => (
          <li key={label}><a className="icon-link" href={href}><Icon path={icon} />{label}</a></li>
        ))}
        <li>
          <button className="icon-link" popoverTarget="email-prompt"><Icon path={envelope} />{email}</button>
        </li>
      </ul>

      {/* mailto alone does nothing for visitors without an email app set up, so offer other ways too */}
      <div id="email-prompt" className="email-prompt" popover="auto" role="dialog" aria-label="Send an email"
        onToggle={() => setCopyLabel('Copy address')}>
        <p>Email <strong>{email}</strong></p>
        <div>
          <a href={`mailto:${email}`}>Open email app</a>
          <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${email}`} target="_blank" rel="noreferrer">Write in Gmail</a>
          <button onClick={copy}>{copyLabel}</button>
          <button popoverTarget="email-prompt" popoverTargetAction="hide">Close</button>
        </div>
      </div>
    </>
  )
}

export default Contact
