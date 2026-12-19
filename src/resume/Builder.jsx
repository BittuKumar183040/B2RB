import { Inline } from "./Inline";
import { safeUrl, papers } from "./layout";
import Seperator from '../components/Seperator';
import { forwardRef } from 'react';
import Header from './components/Header';

const HeaderTitle = ({ title }) => {
  return (
    <header className="mt-2">
      <h1 className="text-sm font-semibold tracking-wide">{title}</h1>
      <Seperator />
    </header>
  )
}

const Builder = forwardRef(({ header, experiences, projects, skills, education, certifications, design, zoom, webpage, template = "minimal" }, ref) => {
  const [width, height] = papers[design.paper];
  const templateClasses = { minimal: "", modern: "resume-modern", sharp: "resume-sharp", compact: "resume-compact" };

  return (
    <div
      style={{ zoom, fontFamily: '"' + design.font + '", sans-serif', width: webpage ? "100%" : width, minHeight: webpage ? undefined : height,
        "--body-size": design.size + "pt", "--leading": design.spacing, "--accent": design.accent,
        ...(design.margin && { padding: design.margin + "pt" }) }}
      data-template={template}
      className={`resume-page mx-auto border border-gray-300 rounded-sm px-8 py-7 flex flex-col shrink-0 bg-white ${templateClasses[template] ?? ""}`}
      ref={ref}
    >

      <style>{'@page {size: ' + design.paper + '; margin: ' + (design.margin ?? 30) + 'pt;}'}</style>
      <Header header={header} />

      {/* EXPERIENCE */}
      {experiences.length > 0 && <HeaderTitle title="EXPERIENCE" />}
      {experiences.map((exp, i) => (
        <div key={i} className="text-sm">
          <div className="flex justify-between font-semibold">
            <span><Inline label="company" path={["experiences", i, "company", "value"]} value={exp.company.value} /></span>
            <span>
              <Inline label="start" path={["experiences", i, "duration", "value", "start"]} value={exp.duration.value.start} /> - <Inline label="end" path={["experiences", i, "duration", "value", "end"]} value={exp.duration.value.end} />
            </span>
          </div>
          <div className="flex justify-between italic">
            <span><Inline label="designation" path={["experiences", i, "designation", "value"]} value={exp.designation.value} /></span>
            <span><Inline label="location" path={["experiences", i, "location", "value"]} value={exp.location.value} /></span>
          </div>
          <div className="space-y-px">
            {exp.description.value.map((section, idx) => (<div key={idx}>
              <div className=' flex items-center gap-2'>
                <div className=" font-semibold ">
                  <Inline label="Specialty" path={["experiences", i, "description", "value", idx, "label"]} value={section.label} />
                </div>
                {section.sublabel && section.sublabel.value.length > 0 &&
                  <div className=" italic">
                    <> - <Inline label="Technologies" path={["experiences", i, "description", "value", idx, "sublabel", "value"]} value={section.sublabel.value} /></>
                  </div>
                }
              </div>
              <ul className={`list-disc ${section.sublabel && section.sublabel.value.length > 0 ? "ml-7" : "ml-6"}`}>{section.value.map((bullet, bulletIndex) => bullet && <li key={bulletIndex}><Inline label="Experience bullet" path={["experiences", i, "description", "value", idx, "value", bulletIndex]} value={bullet} /></li>)}</ul>
            </div>
            ))}
          </div>
        </div>
      ))}

      <section>
        {projects.length > 0 && (
          <HeaderTitle title={"PROJECTS"} />
        )}
        {projects?.map((project, index) => {

          return (
            <section key={index}>
              <div className="flex justify-between gap-2 text-sm font-medium">
                <div className="flex gap-2 items-center">
                  <span className={project.title.className}><Inline label="title" path={["projects", index, "title", "value"]} value={project.title.value} /></span>
                  <span>|</span>
                  <span className={project.technology.className}><Inline label="technology" path={["projects", index, "technology", "value"]} value={project.technology.value} /></span>
                </div>
                <div className="flex flex-1 gap-2 ml-2">
                  {project.live.value && (
                    <a className={project.live.className} href={safeUrl(project.live.value)} rel="noopener noreferrer" target="_blank" >View</a>
                  )}
                  {project.github.value && (
                    <a className={project.github.className} href={safeUrl(project.github.value)} rel="noopener noreferrer" target="_blank" >Github</a>
                  )}
                </div>
                <div className={project.date.className}><Inline label="date" path={["projects", index, "date", "value"]} value={project.date.value} /></div>
              </div>
              <ol className={project.description.className}>
                {project.description.value.map((bullet, bulletIndex) => bullet && <li key={bulletIndex}><Inline label="Project bullet" path={["projects", index, "description", "value", bulletIndex]} value={bullet} /></li>)}
              </ol>
            </section>
          )
        })
        }
      </section>

      <section>
        {skills.length > 0 && (
          <HeaderTitle title={"TECHNICAL SKILLS"} />
        )}
        <div className="space-y-px ml-3">
          {skills.map((skill, index) => {

            return (
              <p key={index}>
                <span className={skill.category.className}>
                  <Inline label="category" path={["skills", index, "category", "value"]} value={skill.category.value} />:
                </span>
                <span className={skill.items.className}>
                  {" "}<Inline label="items" path={["skills", index, "items", "value"]} value={skill.items.value} />
                </span>
              </p>
            )
          })}
        </div>
      </section>

      <section>
        {education.length > 0 && <HeaderTitle title={"EDUCATION"} />}
        {education.map((edu, index) => (
          <div key={index} className="ml-3">
            <div className="flex justify-between text-sm font-medium mt-2">
              <p className={edu.degree.className}>
                <Inline label="degree" path={["education", index, "degree", "value"]} value={edu.degree.value} />
              </p>

              <p className={edu.location.className}>
                <Inline label="location" path={["education", index, "location", "value"]} value={edu.location.value} />
              </p>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <p className={edu.college.className}>
                <Inline label="college" path={["education", index, "college", "value"]} value={edu.college.value} />
              </p>
              <p className={edu.duration.className}>
                <Inline label="duration" path={["education", index, "duration", "value"]} value={edu.duration.value} />
              </p>
            </div>
          </div>
        ))}
      </section>


      <section>
        {certifications.length > 0 && (
          <HeaderTitle title={"CERTIFICATIONS / ACHIEVEMENTS"} />
        )}
        <ol className="list-disc pl-5 space-y-1 text-sm mt-2 ml-4">
          {certifications.map((cert, index) => (
            <li key={index}>
              <span className={cert.title.className}>
                <Inline label="title" path={["certifications", index, "title", "value"]} value={cert.title.value} />
              </span>
              {cert.year.value && (
                <span className={cert.year.className}> {" - "}<Inline label="year" path={["certifications", index, "year", "value"]} value={cert.year.value} /> </span>
              )}
              {cert.issuer.value && (
                <span> {" | "}<Inline label="issuer" path={["certifications", index, "issuer", "value"]} value={cert.issuer.value} /> </span>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
});

export default Builder
