# Hashtag Drone Frame v0.3

Parametric, 3D-printable `#` frame concept based on the Crazyflie size class.
The two longitudinal rails are fixed. Two transverse bars slide in Y, and the
four keyed motor pods slide in X. Default motor centres are located at the four
intersections of the hashtag. Both transverse bars carry a recessed
`Hashtag Robotics` wordmark.

This is a mechanical fit prototype, not a flight-qualified airframe.

## v0.3 assumptions

- Motor: 7 x 16 mm brushed coreless, press-fit split cup
- Propeller: 47 mm maximum
- Default motor centres: 62 x 62 mm
- X motor-centre spacing: approximately 57.4-78.6 mm
- Y motor-centre spacing: approximately 53-71 mm
- Default propeller-tip gap: 15 mm
- Default guard-to-guard gap: 8 mm
- Controller/deck holes: 30.5 mm square, 2.4 mm through holes
- Print profile: Bambu Lab P2S, hardened-steel 0.4 mm nozzle, Bambu PLA-CF,
  0.12 mm layer
- Branding: 0.55 mm recessed engraving, never a through-cut
- Propeller mockup: 47 mm, 0.8 mm shaft, three blades, CW/CCW variants
- Fasteners: M3-envelope printed matched pair, 0.70 mm print-optimised pitch

The CAD hard stops were checked so that 47 mm propeller discs cannot overlap at
the minimum X/Y settings. Do not substitute larger propellers without updating
and re-validating the parameters.

## Printed parts

- 1 x `hashtag_base_frame_print.stl`
- 2 x `hashtag_crossbar_print.stl`
- 4 x `hashtag_motor_slider_7mm_print.stl`
- 4 x `hashtag_prop_guard_47mm_print.stl` (optional)
- 2 x `hashtag_propeller_cw_print.stl` (fit/display prototype only)
- 2 x `hashtag_propeller_ccw_print.stl` (fit/display prototype only)
- 8 x `hashtag_fastener_bolt_M3_print.stl`
- 8 x `hashtag_fastener_nut_M3_print.stl`

`hashtag_propeller_set_print.stl` contains the complete two-CW/two-CCW set.
The printable propellers match the requested three-blade appearance, but they
are not flight-qualified. Use balanced, injection-moulded 47 mm propellers for
powered flight unless the printed geometry is professionally validated.

`hashtag_fastener_set_P2S.3mf` contains eight bolts and eight matching nuts.
Their 0.70 mm thread is deliberately coarser than ISO M3 for reliable FDM
printing. Use printed bolts only with the printed nuts; the 3.25 mm frame holes
also accept standard metal M3 hardware.

## Bambu Studio plates

- `hashtag_drone_fit_test_P2S.3mf`: branded bar, motor pod and one fastener pair
- `hashtag_fastener_set_P2S.3mf`: eight printed bolts and eight printed nuts
- `hashtag_brand_props_upgrade_P2S.3mf`: branded bars, four props and fasteners
- `hashtag_drone_7mm_full_kit_P2S.3mf`: complete frame, guards, props and fasteners

Matching P2S G-code and toolpath preview files are in `print_ready/`.

## Interactive 3D product experience

The `web/` folder mirrors the two-layer product presentation used by the
Hashtag Robotics SO-101 site:

- `web/index.html`: interactive digital prototype with part inspection,
  exploded view, animated assembly, X/Y rail adjustment and clearance warnings
- `web/product.html`: scroll-driven 3D assembly story, BOM, PLA-CF print profile,
  commissioning sequence and flight-critical limits

Serve the repository root so the viewer can load the exact local STL files:

```bash
python3 -m http.server 8788 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8788/web/index.html`. Opening the HTML directly as
`file://` is not supported because browsers block local STL fetches.

## PLA-CF precision profile

The embedded profile assumes **Bambu PLA-CF**, not generic third-party PLA-CF:

- Hardened-steel 0.4 mm nozzle; do not use a stainless-steel nozzle
- Nozzle 230 C, textured PEI plate 55 C
- 0.12 mm layers, Arachne wall generator, four wall loops
- 35% gyroid infill
- 40 mm/s outer walls, 25 mm/s small perimeters
- 0.12 mm elephant-foot compensation, aligned seam, automatic 3 mm brim
- Supports and ironing disabled to preserve threads and engraved lettering

Dry Bambu PLA-CF before printing: 50 C for 8 hours in a blast dryer or 55 C
for 8 hours in AMS 2 Pro / AMS HT. Keep it dry during the print. Re-slice with
the manufacturer's profile when using another PLA-CF brand.

## Hardware

- 8 x printed M3-envelope bolts and 8 x matching printed nuts for fit/prototyping
- Recommended for powered tests: 8 x metal M3 x 8 mm low-profile screws
- Recommended for powered tests: 8 x metal M3 nyloc nuts
- Thin M3 washers as needed
- 4 x 7 x 16 mm motors
- 2 x CW and 2 x CCW 47 mm propellers

Use the recessed low-profile head pockets at the crossbar-to-Y-rail locations.
Each motor pod is keyed to the crossbar and locks with its outward M3 hole.

## Recommended workflow

1. Dry the PLA-CF and print `hashtag_drone_fit_test_P2S.3mf` first.
2. Run the printed nut over the printed bolt by hand before installing it.
3. Confirm that the motor pod slides without rocking and locks when tightened.
4. If fit is too tight/loose, change `pod_channel_clearance` in the SCAD source.
5. Check the engraved wordmark for bridged/closed counters before printing the
   full bars; change `brand_engrave_depth` or `brand_size` if needed.
6. Install the two crossbars on top of the fixed rails using four low-profile M3
   screws and nuts.
7. Slide each motor pod over its crossbar and use only its outward locking hole.
8. Set left/right and front/rear positions symmetrically; measure both diagonals.
9. Push motors into the split cups without loading the shafts.
10. Optional guards are printed flat, flipped, and slid over each motor cup.

## Flight-critical checks

- Remove propellers before every geometry adjustment.
- Treat the included three-blade propellers as visual/fit prototypes only. FDM
  surface finish, layer adhesion, mass balance and hub retention are unverified.
- Printed PLA-CF fasteners are fit/prototype parts. Replace them with metal M3
  screws and nyloc nuts before motor-powered or flight testing.
- Verify prop-tip and guard clearances over the full motor/guard height.
- Keep opposite motor pairs symmetric and re-check centre of gravity.
- Changing X/Y motor locations changes roll/pitch torque arms. Update and verify
  the flight-controller control-allocation/mixer model before powered tests.
- Inspect rail locks, motor retention, wiring slack and fastener thread retention.
- Start with a restrained single-motor test, then a no-prop vibration test, then
  a guarded low-throttle tether test.
- PLA-CF is appropriate for fit and stiffness prototypes. Select the final
  flight material only after stiffness, impact, temperature and layer-adhesion
  testing.

With the v0.3 PLA-CF precision profile, the full plate is estimated at 3h07m07s
and 25.57 g. The rail fit-test is 28m28s / 3.00 g; the branding/prop/fastener
upgrade plate is 58m44s / 6.31 g; the fastener-only plate is 19m09s / 1.29 g.
Motors and electronics are not included in these weights.

## Reference scope

The external Crazyflie CAD repository and current Bitcraze motor/propeller data
were used only as dimensional references. This frame geometry was created from
scratch and is intentionally parametric.
