import { describe, expect, it } from "vitest";
import { contacts, formatPhone, georgianMobile } from "@/lib/contact";

describe("phone numbers", () => {
  it.each(["555123456", "555 12 34 56", "+995 555 12-34-56", "995555123456", "00995 (555) 123456"])("reads %s", (typed) => {
    expect(georgianMobile(typed)).toBe("+995555123456");
  });
  it.each(["", "55512345", "5551234567", "322123456", "+15551234567", "+44 7700 900123", "555 12 34 5a", "me@test.local"])("refuses %s", (typed) => {
    expect(georgianMobile(typed)).toBeNull();
  });
  it("shows them in groups, next to the email when there is one", () => {
    expect(formatPhone("+995555123456")).toBe("+995 555 12 34 56");
    expect(contacts({ email: null, phone: "+995555123456" })).toBe("+995 555 12 34 56");
    expect(contacts({ email: "a@test.local", phone: null })).toBe("a@test.local");
  });
});
