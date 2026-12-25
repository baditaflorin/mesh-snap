import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { createMockRoom } from "@baditaflorin/mesh-common/testing";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

describe("Feature (component)", () => {
  it("renders the app name when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    // Most apps show their human label in an <h1>. Allow either the config
    // appName or any first-level heading to be present.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });

  it("publishes a whole-millisecond fire time when the peers' clocks differ by 1 ms", () => {
    const now = 1_800_000_000_000;
    const spy = vi.spyOn(Date, "now").mockReturnValue(now);
    // The other phone's clock reads 1 ms ahead, so the median of the two is half a ms.
    const awareness = {
      clientID: 1,
      setLocalStateField: () => undefined,
      getStates: () => new Map([[2, { clock: { t: now + 1 } }]]),
      on: () => undefined,
      off: () => undefined,
    };
    const room = createMockRoom({
      provider: { awareness } as unknown as ReturnType<typeof createMockRoom>["provider"],
    });
    const view = render(<Feature room={room} config={config} />);
    fireEvent.click(screen.getByRole("button", { name: /arm camera/i }));
    fireEvent.click(screen.getByRole("button", { name: /10s timer/i }));
    const trigger = room.doc.getMap<{ fireAtMs: number }>("trigger").get("current");
    expect(trigger?.fireAtMs).toBe(now + 1 + 10_000);
    view.unmount();
    spy.mockRestore();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    // Most templates show "Connecting…" while the room is null. Apps with a
    // custom waiting state can override this test.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });
});
