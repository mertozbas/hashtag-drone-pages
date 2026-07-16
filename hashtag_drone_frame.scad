// Hashtag (#) micro-drone frame — adjustable X/Y motor geometry
// Reference class: Crazyflie 2.x, 7 x 16 mm brushed motors, 47 mm props.
// Prototype only: validate thrust, vibration, CG and fastener retention before flight.

part = "assembly"; // assembly | frame_preview | base | crossbar | motor_pod | prop_guard | propeller_cw | propeller_ccw | propeller_set | fastener_bolt | fastener_nut | fastener_set
$fn = 72;

// Flight geometry (millimetres)
motor_x = 31;          // default motor centres: +/-31 mm
motor_y = 31;
prop_d = 47;
motor_d = 7.0;
motor_clearance = 0.45;

// Hashtag Robotics mark — recessed into both sliding crossbars.
brand_text = "Hashtag Robotics";
brand_font = "Arial:style=Bold";
brand_size = 4.2;
brand_spacing = 0.88;
brand_engrave_depth = 0.55;

// Visual / fit-check propeller. Not an aerodynamically validated flight part.
prop_blades = 3;
prop_shaft_d = 0.82;  // official 7 x 16 mm motor shaft: 0.8 mm
prop_hub_d = 6.2;
prop_hub_h = 3.0;
prop_blade_root = 3.0;
prop_tip_clearance = 0.36; // compensates the 0.72 mm radial tip section: 47 mm swept diameter

// Print-optimised M3-envelope fastener pair. The 0.70 mm pitch is deliberately
// coarser than ISO M3 so a 0.4 mm nozzle can resolve it. Printed bolt and nut
// must be used as a matched pair; the frame holes also accept metal M3 hardware.
fastener_nominal_d = 3.0;
fastener_clearance_d = 3.25;
fastener_pitch = 0.70;
fastener_shank_l = 7.5;
fastener_head_d = 6.2;
fastener_head_h = 1.40;
fastener_nut_d = 7.0;
fastener_nut_h = 2.8;
fastener_thread_outer_d = 2.90;
fastener_thread_core_d = 2.30;
fastener_nut_minor_d = 2.62;
fastener_nut_groove_d = 3.34;

// Main # frame
rail_x = 31;
rail_length = 98;
rail_width = 6.0;
frame_t = 2.2;
rail_adjust = 11.4;    // hard stop: minimum Y centre is 26.5 mm with 47 mm props

center_w = 42;
center_h = 46;
tie_width = 4.0;
deck_pattern = 30.5;
deck_hole_d = 2.4;

// Sliding crossbars
crossbar_length = 100;
crossbar_width = 7.0;
crossbar_t = 2.2;
crossbar_lock_d = fastener_clearance_d;
motor_slot_d = fastener_clearance_d + 0.15;
motor_slot_min = 35;
motor_slot_max = 48;

// Motor slider pod
pod_x = 21;
pod_y = 13;
pod_base_t = 3.2;
pod_channel_depth = 1.35;
pod_channel_clearance = 0.40;
pod_screw_offset = 7.5;
pod_screw_d = fastener_clearance_d;
motor_cup_od = 11.5;
motor_cup_h = 9.4;

// Optional propeller guard — printed flat, installed upside-down over the pod
guard_id = 50;
guard_od = 54;
guard_ring_t = 2.0;
guard_collar_id = 11.9;
guard_collar_od = 13.7;
guard_height = 18.0;

module rounded_box(size = [10, 10, 2], r = 1) {
    hull() {
        for (x = [-size[0] / 2 + r, size[0] / 2 - r])
            for (y = [-size[1] / 2 + r, size[1] / 2 - r])
                translate([x, y, 0]) cylinder(r = r, h = size[2]);
    }
}

module slot_x(length, width, height) {
    hull() {
        translate([-length / 2 + width / 2, 0, 0]) cylinder(d = width, h = height);
        translate([ length / 2 - width / 2, 0, 0]) cylinder(d = width, h = height);
    }
}

module slot_y(length, width, height) {
    rotate([0, 0, 90]) slot_x(length, width, height);
}

module base_frame() {
    difference() {
        union() {
            // Two fixed longitudinal rails create the vertical strokes of #.
            for (x = [-rail_x, rail_x])
                translate([x, 0, 0])
                    rounded_box([rail_width, rail_length, frame_t], 1.4);

            // Universal central avionics bay.
            rounded_box([center_w, center_h, frame_t], 3.0);

            // Lightweight ties and diagonal load paths into the rails.
            for (y = [-18, 18])
                translate([0, y, 0])
                    rounded_box([2 * rail_x + rail_width, tie_width, frame_t], 1.0);

            for (sx = [-1, 1], sy = [-1, 1])
                hull() {
                    translate([sx * (center_w / 2 - 2.0), sy * (center_h / 2 - 3.0), 0])
                        cylinder(d = 3.4, h = frame_t);
                    translate([sx * rail_x, sy * 27, 0])
                        cylinder(d = 3.4, h = frame_t);
                }
        }

        // Central lightening / cable window.
        translate([0, 0, -0.1])
            rounded_box([19, 21, frame_t + 0.2], 2.0);

        // 30.5 mm square deck / controller mounting pattern.
        for (x = [-deck_pattern / 2, deck_pattern / 2])
            for (y = [-deck_pattern / 2, deck_pattern / 2])
                translate([x, y, -0.1]) cylinder(d = deck_hole_d, h = frame_t + 0.2);

        // Two battery-strap / cable slots.
        for (x = [-11.5, 11.5])
            translate([x, 0, -0.1]) slot_y(13, 2.4, frame_t + 0.2);

        // Front/rear Y-adjustment tracks on both longitudinal rails.
        for (x = [-rail_x, rail_x])
            for (y = [-motor_y, motor_y])
                translate([x, y, -0.1])
                    slot_y(rail_adjust, crossbar_lock_d + 0.2, frame_t + 0.2);
    }
}

module crossbar() {
    difference() {
        rounded_box([crossbar_length, crossbar_width, crossbar_t], 1.7);

        // Outer X tracks: the motor pod is keyed by its underside channel.
        for (sx = [-1, 1])
            translate([sx * (motor_slot_min + motor_slot_max) / 2, 0, -0.1])
                slot_x(motor_slot_max - motor_slot_min, motor_slot_d, crossbar_t + 0.2);

        // Flush low-profile M3 head pockets attach this bar to the two Y rails.
        for (x = [-rail_x, rail_x]) {
            translate([x, 0, -0.1])
                cylinder(d = crossbar_lock_d, h = crossbar_t + 0.2);
            translate([x, 0, crossbar_t - fastener_head_h - 0.05])
                cylinder(d = fastener_head_d + 0.30,
                         h = fastener_head_h + 0.15, $fn = 48);
        }

        // Negative-space branding: engraved, not raised and not through-cut.
        translate([0, 0, crossbar_t - brand_engrave_depth])
            linear_extrude(height = brand_engrave_depth + 0.1)
                text(brand_text, size = brand_size, font = brand_font,
                     halign = "center", valign = "center", spacing = brand_spacing);
    }
}

module motor_pod() {
    difference() {
        union() {
            rounded_box([pod_x, pod_y, pod_base_t], 2.0);
            translate([0, 0, pod_base_t])
                cylinder(d = motor_cup_od, h = motor_cup_h);

            // Short triangular roots reduce stress at the cup/base junction.
            for (sx = [-1, 1])
                hull() {
                    translate([sx * 4.8, 0, pod_base_t - 0.2])
                        cylinder(d = 2.8, h = 0.4);
                    translate([sx * 4.0, 0, pod_base_t + 3.4])
                        cylinder(d = 2.8, h = 0.4);
                }
        }

        // Keyed channel prevents pod yaw while it slides along the X bar.
        translate([0, 0, -0.1])
            cube([pod_x + 0.4, crossbar_width + pod_channel_clearance,
                  pod_channel_depth + 0.1], center = true);

        // Motor bore leaves a thin floor above the guide channel.
        translate([0, 0, 1.80])
            cylinder(d = motor_d + motor_clearance, h = pod_base_t + motor_cup_h + 1);

        // Identical pods work left/right; use the outward screw hole in assembly.
        for (x = [-pod_screw_offset, pod_screw_offset])
            translate([x, 0, -0.1]) cylinder(d = pod_screw_d, h = pod_base_t + 0.2);

        // Flex slit and motor-wire exit.
        translate([-0.7, 3.2, pod_base_t - 0.1])
            cube([1.4, 4.5, motor_cup_h + 0.2]);
        translate([0, -motor_cup_od / 2, 5.2])
            rotate([90, 0, 0]) cylinder(d = 2.8, h = 4.0, center = true);
    }
}

module prop_guard() {
    union() {
        difference() {
            cylinder(d = guard_od, h = guard_ring_t);
            translate([0, 0, -0.1]) cylinder(d = guard_id, h = guard_ring_t + 0.2);
        }

        // Four support spokes, printed flat with the guard ring.
        for (a = [0, 90, 180, 270])
            rotate([0, 0, a])
                translate([guard_collar_od / 2 - 0.2, -0.8, 0])
                    cube([guard_id / 2 - guard_collar_od / 2 + 0.8, 1.6, guard_ring_t]);

        // Friction collar slides over the motor cup when the part is flipped.
        difference() {
            cylinder(d = guard_collar_od, h = guard_height);
            translate([0, 0, -0.1])
                cylinder(d = guard_collar_id, h = guard_height + 0.2);
            translate([-1.1, guard_collar_id / 2 - 0.2, -0.1])
                cube([2.2, 3.0, guard_height + 0.2]);
        }
    }
}

module motor_mockup() {
    color([0.20, 0.20, 0.22])
        cylinder(d = motor_d, h = 16);
    color([0.95, 0.35, 0.03])
        translate([0, 0, 16]) cylinder(d = 0.8, h = 3.5);
}

module prop_blade(handedness = 1) {
    // Radial stations: radius, chord, thickness and local pitch angle.
    stations = [
        [prop_blade_root, 6.5, 1.15, 27],
        [8.0,             7.4, 1.05, 23],
        [15.0,            5.7, 0.82, 17],
        [prop_d / 2 - prop_tip_clearance, 2.2, 0.58, 11]
    ];

    for (i = [0 : len(stations) - 2])
        hull() {
            for (j = [i, i + 1])
                translate([stations[j][0], 0, prop_hub_h / 2])
                    rotate([handedness * stations[j][3], 0, 0])
                        cube([0.72, stations[j][1], stations[j][2]], center = true);
        }
}

module propeller(handedness = 1) {
    difference() {
        union() {
            cylinder(d = prop_hub_d, h = prop_hub_h);
            for (a = [0 : 360 / prop_blades : 360 - 360 / prop_blades])
                rotate([0, 0, a]) prop_blade(handedness);
        }

        translate([0, 0, -0.1])
            cylinder(d = prop_shaft_d, h = prop_hub_h + 0.2, $fn = 32);
    }
}

module propeller_set() {
    spacing = prop_d + 4;
    for (x = [-spacing / 2, spacing / 2])
        for (y = [-spacing / 2, spacing / 2])
            translate([x, y, 0])
                propeller(x * y > 0 ? 1 : -1);
}

module helical_ridge(length, inner_r, outer_r, pitch = fastener_pitch) {
    turns = length / pitch;
    linear_extrude(height = length, twist = -360 * turns,
                   slices = max(24, ceil(turns * 12)), convexity = 12)
        polygon([
            [inner_r - 0.08, -pitch * 0.24],
            [outer_r, 0],
            [inner_r - 0.08, pitch * 0.24]
        ]);
}

module printed_fastener_bolt() {
    union() {
        // Hex head prints flat on the bed and is driven with a small socket.
        cylinder(d = fastener_head_d, h = fastener_head_h, $fn = 6);
        translate([0, 0, fastener_head_h - 0.12])
            cylinder(d1 = fastener_head_d * 0.58,
                     d2 = fastener_thread_core_d,
                     h = 0.45, $fn = 36);

        translate([0, 0, fastener_head_h]) {
            cylinder(d = fastener_thread_core_d, h = fastener_shank_l, $fn = 48);
            helical_ridge(fastener_shank_l - 0.55,
                          fastener_thread_core_d / 2 - 0.02,
                          fastener_thread_outer_d / 2);

            // Lead-in helps the printed pair start without cross-threading.
            translate([0, 0, fastener_shank_l - 0.58])
                cylinder(d1 = fastener_thread_outer_d,
                         d2 = fastener_thread_core_d * 0.72,
                         h = 0.58, $fn = 48);
        }
    }
}

module printed_fastener_nut() {
    difference() {
        cylinder(d = fastener_nut_d, h = fastener_nut_h, $fn = 6);
        translate([0, 0, -0.1]) {
            cylinder(d = fastener_nut_minor_d,
                     h = fastener_nut_h + 0.2, $fn = 48);
            helical_ridge(fastener_nut_h + 0.2,
                          fastener_nut_minor_d / 2 - 0.04,
                          fastener_nut_groove_d / 2);
        }
    }
}

module printed_fastener_set() {
    spacing = 10;

    // Eight bolts: four crossbar locks and four motor-pod locks.
    for (i = [0 : 7])
        translate([(i % 4 - 1.5) * spacing,
                   (floor(i / 4) - 1.8) * spacing, 0])
            printed_fastener_bolt();

    // Eight matching nuts.
    for (i = [0 : 7])
        translate([(i % 4 - 1.5) * spacing,
                   (floor(i / 4) + 0.8) * spacing, 0])
            printed_fastener_nut();
}

module assembly(show_guards = true, show_mockups = true,
                show_props = true, show_fasteners = true) {
    pod_z = frame_t + crossbar_t - pod_channel_depth;

    color([0.16, 0.17, 0.19]) base_frame();

    for (y = [-motor_y, motor_y])
        color([0.95, 0.30, 0.03])
            translate([0, y, frame_t]) crossbar();

    for (x = [-motor_x, motor_x])
        for (y = [-motor_y, motor_y]) {
            color([0.12, 0.13, 0.14])
                translate([x, y, pod_z]) motor_pod();

            if (show_guards)
                color([0.10, 0.11, 0.12])
                    translate([x, y, pod_z + pod_base_t + guard_height])
                        rotate([180, 0, 0]) prop_guard();

            if (show_mockups) {
                translate([x, y, pod_z + 1.8]) motor_mockup();

                if (show_props)
                    color([0.16, 0.17, 0.19])
                        translate([x, y, pod_z + 1.8 + 16 + 2.0])
                            propeller(x * y > 0 ? 1 : -1);
            }
        }

    if (show_fasteners) {
        // Four crossbar-to-frame bolts; heads sit flush below the motor pods.
        for (x = [-rail_x, rail_x])
            for (y = [-motor_y, motor_y]) {
                color([0.52, 0.54, 0.57])
                    translate([x, y, frame_t + crossbar_t])
                        rotate([180, 0, 0]) printed_fastener_bolt();
                color([0.42, 0.44, 0.47])
                    translate([x, y, -fastener_nut_h]) printed_fastener_nut();
            }

        // One outward lock per motor pod follows the pod along its X track.
        for (x = [-motor_x, motor_x])
            for (y = [-motor_y, motor_y]) {
                outward_x = x + (x > 0 ? pod_screw_offset : -pod_screw_offset);
                color([0.52, 0.54, 0.57])
                    translate([outward_x, y, pod_z + pod_base_t])
                        rotate([180, 0, 0]) printed_fastener_bolt();
                color([0.42, 0.44, 0.47])
                    translate([outward_x, y, frame_t - fastener_nut_h])
                        printed_fastener_nut();
            }
    }

    // Central avionics envelope, preview only.
    if (show_mockups)
        color([0.12, 0.12, 0.13, 0.85])
            translate([0, 0, frame_t]) rounded_box([36, 40, 5], 3.0);
}

if (part == "base")
    base_frame();
else if (part == "crossbar")
    crossbar();
else if (part == "motor_pod")
    motor_pod();
else if (part == "prop_guard")
    prop_guard();
else if (part == "propeller_cw")
    propeller(1);
else if (part == "propeller_ccw")
    propeller(-1);
else if (part == "propeller_set")
    propeller_set();
else if (part == "fastener_bolt")
    printed_fastener_bolt();
else if (part == "fastener_nut")
    printed_fastener_nut();
else if (part == "fastener_set")
    printed_fastener_set();
else if (part == "frame_preview")
    assembly(true, false, false, false);
else
    assembly(true, true, true, true);
