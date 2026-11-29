import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function extractPersonFromJsonLd(html: string) {
  const match = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
  );
  if (!match) {
    throw new Error("JSON-LD script block not found in index.html");
  }
  const data = JSON.parse(match[1]);
  const person = data["@graph"].find(
    (entity: { "@type"?: string }) => entity["@type"] === "Person"
  );
  if (!person) {
    throw new Error("Person entity not found in JSON-LD @graph");
  }
  return person;
}

describe("index.html JSON-LD Person.image", () => {
  it("lists the real photo (renzo-ramos.jpg) as the first image entry", () => {
    const html = readFileSync(resolve(__dirname, "../index.html"), "utf-8");
    const person = extractPersonFromJsonLd(html);

    expect(person.image[0].contentUrl).toMatch(/img\/renzo-ramos\.jpg$/);
  });
});
