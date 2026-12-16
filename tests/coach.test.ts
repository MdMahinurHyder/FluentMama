import { describe, it, expect } from "vitest";
import { offlineCoach, offlineReply, ruleCheck } from "@/lib/coach";

describe("ruleCheck (offline grammar rules)", () => {
  it("leaves a correct sentence alone", () => {
    const r = ruleCheck("I like pizza.");
    expect(r.corrections).toHaveLength(0);
    expect(r.corrected).toBe("I like pizza.");
    expect(r.checker).toBe("rules");
  });
  it("capitalises a lowercase 'i' and fixes verb agreement", () => {
    const r = ruleCheck("i likes pizza");
    expect(r.corrected).toBe("I like pizza");
    expect(r.corrections.map((c) => c.topic)).toEqual(["Capitalization", "Present simple"]);
  });
  it("fixes third-person singular verbs", () => {
    expect(ruleCheck("She go to school").corrected).toBe("She goes to school");
    expect(ruleCheck("He don't like tea").corrected).toBe("He doesn't like tea");
  });
  it("fixes common learner errors", () => {
    expect(ruleCheck("I am agree with you").corrected).toBe("I agree with you");
    expect(ruleCheck("Please give me more informations").corrected).toBe("Please give me more information");
    expect(ruleCheck("I have 20 years old").corrected).toBe("I am 20 years old");
    expect(ruleCheck("yesterday I go to the market").corrected).toBe("yesterday I went to the market");
  });
  it("never returns more than 5 corrections", () => {
    const r = ruleCheck("i likes it. she go. i am agree. more better informations. discuss about it. I have 5 years old");
    expect(r.corrections.length).toBeLessThanOrEqual(5);
  });
  it("every correction has English and Bangla explanations", () => {
    for (const c of ruleCheck("i likes pizza and she go home").corrections) {
      expect(c.why).toBeTruthy();
      expect(c.whyBn).toBeTruthy();
    }
  });
});

describe("offlineReply / offlineCoach", () => {
  it("mentions how many things to fix", () => {
    const check = ruleCheck("i likes pizza");
    const r = offlineReply(check, "ask", undefined, undefined, 0, "i likes pizza");
    expect(r.reply).toContain("2 things");
  });
  it("praises a correct sentence", () => {
    const r = offlineReply(ruleCheck("I like pizza."), "speak", undefined, undefined, 0, "I like pizza.");
    expect(r.reply).toMatch(/^Nice sentence!/);
  });
  it("cycles follow-up questions with the turn number", () => {
    const a = offlineReply(ruleCheck("Hello."), "roleplay", "interview", undefined, 0, "Hello.").reply;
    const b = offlineReply(ruleCheck("Hello."), "roleplay", "interview", undefined, 1, "Hello.").reply;
    expect(a).not.toBe(b);
  });
  it("does not try to grammar-check Bangla text", () => {
    const r = offlineCoach("আমি ভালো আছি", "ask", undefined, undefined, 0);
    expect(r.corrections).toHaveLength(0);
    expect(r.source).toBe("offline");
  });
});
