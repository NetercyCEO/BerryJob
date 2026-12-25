import React from "react";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { Profile } from "@/types";

export type GeneratedResumeContent = {
  summary: string;
  work_experience: Array<{
    company: string;
    title: string;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
    bullets: string[];
  }>;
};

type Props = {
  profile: Pick<
    Profile,
    | "full_name"
    | "current_title"
    | "location"
    | "email"
    | "phone"
    | "portfolio_url"
    | "skills"
    | "education"
    | "education_track"
  >;
  generated: GeneratedResumeContent;
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1a1a",
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111111",
  },
  subtitle: {
    fontSize: 11,
    color: "#444444",
    marginTop: 3,
  },
  contact: {
    fontSize: 9,
    color: "#666666",
    marginTop: 3,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#111111",
    marginTop: 14,
    marginBottom: 4,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  summaryText: {
    fontSize: 10,
    color: "#333333",
    lineHeight: 1.5,
  },
  skillsText: {
    fontSize: 9,
    color: "#444444",
    lineHeight: 1.4,
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  jobTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#111111",
  },
  jobDates: {
    fontSize: 9,
    color: "#666666",
  },
  jobEntry: {
    marginBottom: 8,
  },
  bullet: {
    fontSize: 9,
    color: "#333333",
    marginLeft: 10,
    marginBottom: 2,
    lineHeight: 1.4,
  },
  eduDegree: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#111111",
  },
  eduDetails: {
    fontSize: 9,
    color: "#555555",
    marginTop: 2,
  },
});

export function ResumePDF({ profile, generated }: Props) {
  const contactParts = [profile.email, profile.phone].filter(Boolean);
  const subtitleParts = [profile.current_title, profile.location].filter(Boolean);
  const educationHeader = [
    profile.education?.degree,
    profile.education?.field ? `in ${profile.education.field}` : null,
    profile.education_track ? `(${profile.education_track})` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View>
          <Text style={styles.name}>{profile.full_name ?? ""}</Text>
          {subtitleParts.length > 0 && (
            <Text style={styles.subtitle}>{subtitleParts.join("  •  ")}</Text>
          )}
          {contactParts.length > 0 && (
            <Text style={styles.contact}>{contactParts.join("  •  ")}</Text>
          )}
          {profile.portfolio_url && (
            <Text style={styles.contact}>{profile.portfolio_url}</Text>
          )}
        </View>

        {generated.summary ? (
          <View>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{generated.summary}</Text>
          </View>
        ) : null}

        {profile.skills.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.skillsText}>{profile.skills.join("  •  ")}</Text>
          </View>
        ) : null}

        {generated.work_experience.length > 0 ? (
          <View>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {generated.work_experience.map((job, i) => (
              <View key={`${job.company}-${i}`} style={styles.jobEntry}>
                <View style={styles.jobHeader}>
                  <Text style={styles.jobTitle}>
                    {job.title} — {job.company}
                  </Text>
                  <Text style={styles.jobDates}>
                    {job.start_date} –{" "}
                    {job.is_current ? "Present" : (job.end_date ?? "")}
                  </Text>
                </View>
                {job.bullets.map((bullet, j) => (
                  <Text key={j} style={styles.bullet}>
                    • {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {educationHeader ? (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            <Text style={styles.eduDegree}>{educationHeader}</Text>
            <Text style={styles.eduDetails}>
              {[profile.education?.institution, profile.education?.graduation_year]
                .filter(Boolean)
                .join("  •  ")}
            </Text>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
