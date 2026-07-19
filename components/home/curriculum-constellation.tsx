"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { homeContent } from "@/content/home";

export function CurriculumConstellation() {
  return (
    <div className="grade-explorer">
      <div className="grade-explorer__axis" aria-hidden="true">
        <span>04–05</span><i /><span>06–08</span><i /><span>09–12</span>
      </div>
      <Tabs defaultValue={homeContent.gradeBands[0]}>
        <TabsList className="grade-explorer__tabs" aria-label="Curriculum grade band" activateOnFocus>
          {homeContent.gradeBands.map((band) => (
            <TabsTrigger key={band} value={band}>
              Grades {band}
            </TabsTrigger>
          ))}
        </TabsList>
        {homeContent.gradeBands.map((band) => (
          <TabsContent className="grade-explorer__specimen" key={band} value={band}>
            <div className="table-scroll" tabIndex={0} aria-label={`Grades ${band} examples`}>
              <table className="curriculum-table">
                <thead>
                  <tr>
                    <th scope="col"><span className="coordinate-dot" aria-hidden="true" />Capability</th>
                    <th scope="col"><span className="coordinate-dot" aria-hidden="true" />Learning focus</th>
                  </tr>
                </thead>
                <tbody>
                  {homeContent.capabilities.map((capability) => (
                    <tr key={capability.id}>
                      <th scope="row">{capability.title}</th>
                      <td>{capability.examples[band]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <div className="grade-explorer__footer">
        <p>
          Classroom lessons, facilitated workshops, discussion tools, and practical
          reflection are designed to work as one delivery model.
        </p>
        <Link className={buttonVariants({ variant: "outline" })} href="/curriculum">
          Explore the curriculum
        </Link>
      </div>
    </div>
  );
}
