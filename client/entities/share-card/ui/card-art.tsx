import type { CSSProperties, FC } from "react";
import type { TFunction } from "i18next";
import { LaurelWreath } from "@/shared/ui/LaurelWreath";
import { milestoneLabel } from "@/entities/material-history/@x/share-card";
import type { CardFormat, ICardEssay, ICardMaterial, ICardRecap, ICardWord, IMetricValue, IShareCardSnapshot } from "../model";
import { CARD_SIZES } from "../lib/card-links";
import { formatMetric, metricLabel } from "../lib/card-text";

interface CardArtProps {
  snapshot: IShareCardSnapshot;
  format: CardFormat;
  t: TFunction;
  locale: string;
  // The site address under the card, e.g. "studytracker.xyz"
  site: string;
}

const INK = "#fafafa";
const PAPER = "#0a0a0a";
const MUTED = "rgba(250,250,250,0.62)";
const FAINT = "rgba(250,250,250,0.16)";
// The image loads PT Serif itself; the live preview in the browser falls back to a close serif
const FONT = "PT Serif, Georgia, serif";

// Only flex and inline styles: the same picture is drawn by next/og (Satori) for the image and by the
// browser for the live preview. Every element with more than one child is a flex box, as Satori needs
const col = (style: CSSProperties = {}): CSSProperties => ({ display: "flex", flexDirection: "column", ...style });
const row = (style: CSSProperties = {}): CSSProperties => ({ display: "flex", flexDirection: "row", ...style });

const MetricRows: FC<{ material: ICardMaterial; t: TFunction; locale: string; compact: boolean }> = ({ material, t, locale, compact }) => {
  const metrics = material.metrics.filter((metric) => metric.key !== "Mastery" || !material.wreath);
  if (metrics.length === 0) return null;

  return (
    <div style={col({ width: "100%", borderTop: `1px solid ${FAINT}` })}>
      {metrics.map((metric) => (
        <div
          key={metric.key}
          style={row({
            justifyContent: "space-between",
            alignItems: "baseline",
            padding: compact ? "18px 0" : "24px 0",
            borderBottom: `1px solid ${FAINT}`,
          })}
        >
          <span style={{ fontSize: compact ? 30 : 34, color: MUTED }}>{metricLabel(t, metric.key)}</span>
          <span style={row({ alignItems: "baseline", fontSize: compact ? 40 : 46, fontWeight: 700 })}>
            {metric.then && (
              <span style={{ fontSize: compact ? 28 : 32, fontWeight: 400, color: MUTED, marginRight: 16 }}>
                {`${formatMetric(t, locale, metric.key, metric.then)} →`}
              </span>
            )}
            {formatMetric(t, locale, metric.key, metric.now)}
          </span>
        </div>
      ))}
    </div>
  );
};

// "листопад 2026" for a month, "2026 у Studytracker" for a year
const periodTitle = (t: TFunction, locale: string, recap: ICardRecap) => {
  if (recap.kind === "Year") return t("shareCards.recap.year", { year: recap.period });
  const [year, month] = recap.period.split("-").map(Number);
  const title = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  // A title: "Листопад 2026 р.", although the month alone is written in lower case
  return title.charAt(0).toLocaleUpperCase(locale) + title.slice(1);
};

const WordRow: FC<{ label: string; word: ICardWord; detail: string; compact: boolean }> = ({ label, word, detail, compact }) => (
  <div style={row({ justifyContent: "space-between", alignItems: "baseline", padding: compact ? "18px 0" : "24px 0", borderBottom: `1px solid ${FAINT}` })}>
    <span style={{ fontSize: compact ? 30 : 34, color: MUTED }}>{label}</span>
    <span style={row({ alignItems: "baseline" })}>
      <span style={{ fontSize: compact ? 40 : 46, fontWeight: 700 }}>{word.term}</span>
      <span style={{ fontSize: compact ? 26 : 30, color: MUTED, marginLeft: 16 }}>{detail}</span>
    </span>
  </div>
);

// A month or a year of study: the period, time in the middle of the wreath, the totals and two words
const RecapArt: FC<CardArtProps & { recap: ICardRecap }> = ({ snapshot, format, t, locale, recap }) => {
  const story = format === "story";
  const time = recap.metrics.find((metric) => metric.key === "TimeSpent");
  const timeText = time ? formatMetric(t, locale, "TimeSpent", time.now) : "";
  // The time sits inside the wreath: longer texts ("11 год 32 хв") get smaller so they stay inside it
  const timeSize = Math.round(Math.min(story ? 96 : 80, ((story ? 96 : 80) * 7) / Math.max(timeText.length, 1)));
  const others = recap.metrics.filter((metric) => metric !== time);
  const wreathSize = story ? 560 : 420;
  const titles = snapshot.materials.map((material) => material.title).filter(Boolean).join(" · ");

  return (
    <div style={col({ alignItems: "center", width: "100%" })}>
      <span style={{ fontSize: story ? 64 : 54, fontWeight: 700, textAlign: "center", lineHeight: 1.15 }}>{periodTitle(t, locale, recap)}</span>
      {titles && <span style={{ fontSize: 28, color: MUTED, marginTop: 12, textAlign: "center" }}>{titles}</span>}

      {(recap.wreath || time) && (
        <div style={{ display: "flex", position: "relative", width: wreathSize, height: wreathSize, alignItems: "center", justifyContent: "center", marginTop: 24 }}>
          {recap.wreath && (
            <LaurelWreath
              leaves={recap.wreath.leaves}
              max={recap.wreath.maxLeaves}
              hideEmpty
              label={t("shareCards.wreath")}
              color={INK}
              size={wreathSize}
            />
          )}
          {time && (
            <div style={col({ position: recap.wreath ? "absolute" : "relative", alignItems: "center" })}>
              <span style={{ fontSize: timeSize, fontWeight: 700, lineHeight: 1 }}>{timeText}</span>
              <span style={{ fontSize: 28, color: MUTED, marginTop: 8 }}>{t("shareCards.metrics.TimeSpent")}</span>
            </div>
          )}
        </div>
      )}

      <div style={col({ width: "100%", marginTop: 24, borderTop: `1px solid ${FAINT}` })}>
        {others.map((metric) => (
          <div key={metric.key} style={row({ justifyContent: "space-between", alignItems: "baseline", padding: story ? "22px 0" : "16px 0", borderBottom: `1px solid ${FAINT}` })}>
            <span style={{ fontSize: story ? 34 : 30, color: MUTED }}>{metricLabel(t, metric.key)}</span>
            <span style={{ fontSize: story ? 46 : 40, fontWeight: 700 }}>{formatMetric(t, locale, metric.key, metric.now)}</span>
          </div>
        ))}
        {recap.mostReviewedWord && (
          <WordRow
            label={t("shareCards.metrics.MostReviewedWord")}
            word={recap.mostReviewedWord}
            detail={t("shareCards.recap.times", {
              count: recap.mostReviewedWord.answers.value ?? recap.mostReviewedWord.answers.atLeast ?? 0,
              value: formatMetric(t, locale, "Answers", recap.mostReviewedWord.answers),
            })}
            compact={!story}
          />
        )}
        {recap.hardestWord && (
          <WordRow
            label={t("shareCards.metrics.HardestWord")}
            word={recap.hardestWord}
            detail={t("shareCards.recap.missed", {
              misses: formatMetric(t, locale, "Answers", recap.hardestWord.misses),
              answers: formatMetric(t, locale, "Answers", recap.hardestWord.answers),
            })}
            compact={!story}
          />
        )}
      </div>
    </div>
  );
};

// The exam's own name from its code ("Ielts/B2/Essay" → "IELTS B2"); names are never translated
const EXAM_NAMES: Record<string, string> = { Ielts: "IELTS", Goethe: "Goethe-Zertifikat", Dtz: "DTZ", Dtb: "DTB", Norskprove: "Norskprøve" };
const examName = (format?: string | null) => {
  const [exam, level] = format?.split("/") ?? [];
  return exam && EXAM_NAMES[exam] ? `${EXAM_NAMES[exam]} ${level ?? ""}`.trim() : null;
};

const score = (value?: IMetricValue | null) =>
  value == null ? "" : value.value != null ? String(value.value) : `${value.atLeast ?? 0}+`;

// "My essay: 6.5 → 7.5" for IELTS, "64 → 78" otherwise: the first and latest score, no title, no text
const EssayArt: FC<CardArtProps & { essay: ICardEssay }> = ({ format, t, locale, essay }) => {
  const story = format === "story";
  const exam = examName(essay.format);
  const band = essay.format?.startsWith("Ielts/") && essay.latestResult;
  const latest = band ? essay.latestResult! : score(essay.latestScore);
  const first = band ? essay.firstResult : essay.firstScore ? score(essay.firstScore) : null;
  const language = t(`essays.languages.${essay.language}` as "essays.languages.de", { defaultValue: essay.language });

  return (
    <div style={col({ alignItems: "center", width: "100%" })}>
      <span style={{ fontSize: story ? 56 : 48, fontWeight: 700, textAlign: "center" }}>{t("shareCards.essay.heading")}</span>
      <span style={{ fontSize: 30, color: MUTED, marginTop: 12, textAlign: "center" }}>{[language, exam].filter(Boolean).join(" · ")}</span>
      <div style={row({ alignItems: "baseline", marginTop: story ? 96 : 56 })}>
        {first && <span style={{ fontSize: story ? 110 : 90, color: MUTED }}>{`${first} → `}</span>}
        <span style={{ fontSize: story ? 190 : 150, fontWeight: 700, lineHeight: 1 }}>{latest}</span>
      </div>
      <span style={{ fontSize: 30, color: MUTED, marginTop: 20 }}>
        {band ? t("shareCards.essay.band") : t("shareCards.essay.score")}
      </span>
      <span style={{ fontSize: 30, color: MUTED, marginTop: story ? 72 : 40, textAlign: "center" }}>
        {t("shareCards.essay.drafts", {
          count: essay.drafts,
          date: new Date(essay.reviewedAt).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }),
        })}
      </span>
    </div>
  );
};

// A progress card: the wreath, what was reached, and a way to join
export const CardArt: FC<CardArtProps> = (props) => {
  const { snapshot, format, t, locale, site } = props;
  const { width, height } = CARD_SIZES[format];
  const story = format === "story";
  const [main, ...others] = snapshot.materials;
  const mastery = main?.metrics.find((metric) => metric.key === "Mastery");
  const wreathSize = story ? 620 : 470;
  const milestone = snapshot.milestone;

  return (
    <div
      style={col({
        width,
        height,
        backgroundColor: PAPER,
        color: INK,
        fontFamily: FONT,
        padding: story ? "110px 96px 96px" : "72px 88px 64px",
        alignItems: "center",
        justifyContent: "space-between",
      })}
    >
      <span style={{ fontSize: 28, letterSpacing: 10, color: MUTED }}>STUDYTRACKER</span>

      {snapshot.essay ? (
        <EssayArt {...props} essay={snapshot.essay} />
      ) : snapshot.recap ? (
        <RecapArt {...props} recap={snapshot.recap} />
      ) : (
      <>
      <div style={col({ alignItems: "center", width: "100%" })}>
        {main?.wreath && (
          <div style={{ display: "flex", position: "relative", width: wreathSize, height: wreathSize, alignItems: "center", justifyContent: "center" }}>
            <LaurelWreath
              leaves={main.wreath.leaves}
              max={main.wreath.maxLeaves}
              closed={main.wreath.isClosed}
              goldLeaf={main.wreath.hasGoldLeaf}
              hideEmpty
              label={t("shareCards.wreath")}
              color={INK}
              size={wreathSize}
            />
            {mastery && (
              <div style={col({ position: "absolute", alignItems: "center" })}>
                <span style={{ fontSize: story ? 120 : 96, fontWeight: 700, lineHeight: 1 }}>
                  {formatMetric(t, locale, "Mastery", mastery.now)}
                </span>
                <span style={{ fontSize: 28, color: MUTED, marginTop: 8 }}>
                  {mastery.then
                    ? t("shareCards.masteryFrom", { then: formatMetric(t, locale, "Mastery", mastery.then) })
                    : t("shareCards.metrics.Mastery")}
                </span>
              </div>
            )}
          </div>
        )}

        {main?.title && (
          <span style={{ fontSize: story ? 68 : 56, fontWeight: 700, textAlign: "center", marginTop: main.wreath ? 24 : 0, lineHeight: 1.15 }}>
            {main.title}
          </span>
        )}

        {milestone && (
          <div style={col({ alignItems: "center", marginTop: 28 })}>
            <span style={{ fontSize: story ? 60 : 50, textAlign: "center", lineHeight: 1.2 }}>
              {milestoneLabel(t, { ...milestone, id: "", isBackfilled: false, awardedAt: milestone.achievedAt })}
            </span>
            <span style={{ fontSize: 28, color: MUTED, marginTop: 12 }}>
              {new Date(milestone.achievedAt).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
        )}

        {!milestone && main?.since && (
          <span style={{ fontSize: 28, color: MUTED, marginTop: 16 }}>
            {t("shareCards.since", {
              // With the day the month is declined as the phrase needs it ("з 1 вересня")
              date: new Date(`${main.since}T00:00:00Z`).toLocaleDateString(locale, {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }),
            })}
          </span>
        )}
      </div>

      <div style={col({ width: "100%" })}>
        {main && <MetricRows material={main} t={t} locale={locale} compact={!story} />}
        {others.map((material, index) => (
          <div key={index} style={col({ width: "100%", marginTop: 28 })}>
            {material.title && <span style={{ fontSize: 36, fontWeight: 700, marginBottom: 8 }}>{material.title}</span>}
            <MetricRows material={material} t={t} locale={locale} compact />
          </div>
        ))}
      </div>
      </>
      )}

      <div style={col({ alignItems: "center" })}>
        {snapshot.displayName && <span style={{ fontSize: 34, marginBottom: 12 }}>{`— ${snapshot.displayName}`}</span>}
        <span style={{ fontSize: 28, color: MUTED }}>{t("shareCards.join", { site: `${site}/r/${snapshot.referralCode}` })}</span>
      </div>
    </div>
  );
};
