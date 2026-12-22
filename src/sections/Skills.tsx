import { skillGroups } from '../utils/skills'

function Skills() {
  return (
    <>
      <h2>Tech Skills</h2>
      <dl className="skills-list">
        {skillGroups.map((group) => (
          <div key={group.name}>
            <dt>{group.name}:</dt>
            <dd>{group.skills.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export default Skills
