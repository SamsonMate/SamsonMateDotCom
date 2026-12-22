function Experience() {
  return (
    <>
      <h1>Experience</h1>
      {/* TODO: export the resume PDF without phone number to public/resume.pdf */}
      <p><a href="/resume.pdf" target="_blank" rel="noreferrer">Download resume (PDF)</a></p>

      <h2>Education</h2>
      <h3>Saint Mary's University, Halifax, NS | Expected Apr 2027</h3>
      <p>BSc Honours in Computing Science, Minor in Mathematics. GPA 3.7/4.30. Dean's List.</p>

      <h2>Work Experience</h2>
      <h3>Shift Supervisor, Philthy Philly's, Halifax, NS | Oct 2023 – Nov 2024</h3>
      <ul>
        <li>Supervised shifts in a high-volume restaurant, assigning tasks by each person's strengths and resolving team conflicts.</li>
        <li>Resolved customer complaints and kept service running through rushes and equipment failures.</li>
      </ul>
      <h3>Associate, Mary Brown's, St. John's, NL | Mar 2022 – Aug 2023</h3>
      <ul>
        <li>Handled in-person, phone, drive-thru and online orders accurately.</li>
      </ul>
    </>
  )
}

export default Experience
