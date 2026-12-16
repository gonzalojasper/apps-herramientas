/* Conținutul secțiunilor bonus (protocol, 23 de greșeli, plan de 90 de zile, referințe). Informațiile tehnice sunt orientative; obligatorii sunt normele și datele producătorului. */
window.SQC = {
  protokoll: [
    { t: 'Take over the fault report', d: 'Ask the questions calmly before you open the panel. The more exact the description, the shorter the search.', pts: ['What is down (one device, one circuit, everything)? Since when, suddenly or gradually?', 'Was there a trigger: renovation, storm, water, a new appliance?', 'Is a protection tripping (breaker, RCD) or is there simply no voltage?', 'Take the diagram, the bill of materials and the last inspection report; compare them with the installation.'] },
    { t: 'Secure the area', d: 'Only qualified electricians work on the installation. The five safety rules (NBN EN 50110-1) apply before any work that involves de-energising.', pts: ['Disconnect completely from the supply (all poles).', 'Secure against reconnection (padlock, tag).', 'Verify absence of voltage on all poles (two-pole detector, tested before and after on a known source).', 'Earth and short-circuit, where the installation requires it.', 'Cover or fence off neighbouring parts that remain live.'] },
    { t: 'Visual check', d: 'Many faults can be seen before measuring.', pts: ['Discolouration, burn marks, a smell of burning, melted terminals.', 'Position of the protections: breakers and RCDs tripped?', 'Loose terminals, loose conductors, crushed cables, signs of rodents.', 'Damp, dust, insects in the panel.', 'Do the labels match the installation?'] },
    { t: 'Locate', d: 'Halve instead of guessing: always check the half of the route where the fault must be.', pts: ['Go from the protection towards the load: supply, protection, line, switching device, load.', 'Open the circuit in the middle (junction box, terminal) and check both halves.', 'If the RCD trips: reconnect the circuits one by one until it drops again.', 'For controls: judge the inputs, the coil, the auxiliary contacts and the output separately.'] },
    { t: 'Measure', d: 'The decision comes from the measurement, not from suspicion. Instruments to NBN EN 61557, checked before every measurement.', pts: ['Voltage: L–N, L–PE, N–PE, and for three-phase also L–L.', 'Continuity and resistance only with the installation de-energised.', 'Insulation resistance at 500 V d.c. (nominal voltage up to 500 V), with loads and electronics disconnected. Indicative value under HD 60364-6: at least 1 MΩ (typical – verify the AREI/RGIE limits).', 'Fault-loop impedance and the tripping condition, if you suspect lines that are too long.', 'RCD: measure the tripping current and time, do not just press the test button.'] },
    { t: 'Repair', d: 'Fix the cause, not the symptom.', pts: ['Replace the faulty device with an equivalent or better one (same data).', 'Never increase the rated current of a breaker to get around a trip.', 'Tighten the terminals to the prescribed torque.', 'Clarify the cause (overload, damp, heat, vibration) so that it does not come back.'] },
    { t: 'Check and document', d: 'The job is only finished after the test.', pts: ['Functional test and re-measurement of the affected circuits.', 'Check the RCD (button and measurement), record insulation and PE continuity again.', 'Update the diagram and the labels; take photos before and after.', 'Complete the report and explain to the client what you found and what you changed.'] }
  ],
  fehler: [
    ['Starting without checking for voltage', 'The most frequent and most dangerous mistake.', 'Follow the five safety rules, use a two-pole detector and test it on a known source before and after.'],
    ['Not comparing the diagram with the installation', 'Diagrams are often old; you search in the wrong place.', 'Check by sampling on site, mark the differences on the diagram and update it.'],
    ['Repairing only the symptom', 'The breaker trips, so a bigger one goes in.', 'Do not increase the rated current without checking the cross-section and the installation method. Look for the cause of the overload.'],
    ['Resetting the RCD over and over', 'Repeated reconnections hide a real insulation fault.', 'Disconnect the circuits one by one, measure the insulation, unplug the loads one at a time.'],
    ['Neutral swapped between circuits with different RCDs', 'A shared neutral after two RCDs makes both of them trip.', 'Each RCD group has its own neutral. Look for bridges and tangles on the neutral bars.'],
    ['Measuring continuity while live', 'Wrong values; at worst a destroyed instrument or an accident.', 'Continuity and resistance are measured only with the installation de-energised.'],
    ['Measuring insulation with electronics connected', 'SPDs, power supplies and drives falsify the result or get damaged.', 'Disconnect the loads, separate the SPD and the electronics, then measure.'],
    ['Not noticing loose terminals', 'Poor contacts heat up and fail only under load.', 'Check the tightening torque, look for discolouration, check under load with thermal imaging.'],
    ['Blindly trusting the instrument', 'Flat battery, faulty lead, wrong range.', 'Test on a known source before measuring and check the leads.'],
    ['Making several changes at once', 'Then nobody knows what solved the problem.', 'One change, one test, the result noted, then the next.'],
    ['Not asking the client', 'The best information (since when, after what) stays unused.', 'Ask the questions from step 1 every time and write down the answers.'],
    ['Unsuitable tripping curve', 'A C-curve breaker on a long line trips too late on a fault.', 'Measure the loop impedance and prove the tripping condition; choose the curve according to the load.'],
    ['Not checking the phase sequence', 'The motor turns backwards, the pump does not deliver, the fan cools badly.', 'Check the phase sequence with an indicator before the motor’s first start.'],
    ['Wrong voltage on the contactor coil', 'A 24 V contactor on 230 V burns out; a 230 V one on 24 V does not pull in.', 'Compare the coil voltage on the device with the control voltage.'],
    ['Confusing NC and NO contacts', 'The circuit works backwards: the emergency stop does not act, the interlock is missing.', 'Read the markings: 13/14 NO, 21/22 NC. Compare on the diagram and on the device.'],
    ['Motor protection set to maximum', 'The motor is no longer protected.', 'Set it to the rated current on the motor nameplate, not to the end of the scale.'],
    ['Not measuring the protective conductor', 'A broken PE is not visible in normal operation.', 'Measure PE continuity between the panel, enclosures and loads (low resistance, per HD 60364-6).'],
    ['Control circuit without its own protection', 'A fault in the control stops the whole outgoing feeder.', 'Protect the control circuits separately (control transformer, power supply, suitable breaker).'],
    ['Unchecked buttons and emergency stop', 'Dirty contact blocks cause random faults.', 'Operate and measure the contact blocks; when in doubt, replace.'],
    ['Ignoring voltage drop', 'Long lines with a small cross-section: devices run badly or stop.', 'Measure or calculate; typical limits are around 3 % for lighting and 5 % for other loads from the supply point (typical – verify the current AREI/RGIE value).'],
    ['Mixing up circuits', 'Two circuits share the neutral or PE in one cable; the RCD trips for no apparent reason.', 'Own set of conductors for each circuit, clean separation on the neutral and PE bars.'],
    ['Documenting nothing', 'Next time the search starts from zero.', 'Enter the photos, measured values and changes in the report and on the labels straight away.'],
    ['Re-energising without a functional test', 'A half-fixed fault comes back, and the client notices it first.', 'Before handover: functional test, RCD test and a talk with the client.']
  ],
  plan: [
    ['Starting point', ['Photograph three recent jobs and judge them honestly: how would a client see them?', 'Open the example project in the app and create a project of your own.', 'Fill in the title block (name, company, address).']],
    ['Build the standard panel', ['Rebuild a typical house panel as a project.', 'Choose the rows and width so that about 20 % spare remains.', 'Duplicate the project as a template.']],
    ['Send the first PDF', ['Export the PDF and look at it critically: is everything legible?', 'Send the documentation to the next client or to your boss.', 'Note the reaction.']],
    ['Bill of materials and quote', ['Ask your supplier for prices for the bill of materials.', 'Fill in the manufacturer and the codes for the devices.', 'Write a quote with the panel sheet attached.']],
    ['Labelling and order', ['Give every circuit a clear name.', 'Compare the labels in the real panel with those in the app.', 'Set your own labelling standard.']],
    ['Checks and measurements', ['Repeat insulation resistance, PE continuity and the RCD test according to HD 60364-6 and the AREI/RGIE.', 'Enter the values in a report of your own.', 'Send the instrument for calibration, if it is due.']],
    ['Practise the controls', ['In the simulator, build the latching circuit, with and without a fault.', 'Run the reversing starter with and without interlock.', 'Draw a real control circuit from your own company in the diagram.']],
    ['Troubleshooting by protocol', ['Apply the seven steps on the next three call-outs.', 'For each one, write in two sentences what caused the fault.', 'Add your own experience to the list of mistakes.']],
    ['Audit with the Blacklist', ['Run one of your own panels through the 23 mistakes.', 'Document the findings with a photo and a fix.', 'Turn them into a personal checklist.']],
    ['Communicating with the client', ['Deliver before/after photos and the PDF on every job.', 'Explain to the client in plain terms what you built.', 'Ask for a short opinion or a recommendation.']],
    ['Choose a direction', ['Decide which field you want to develop (wallbox, photovoltaics, building automation, control panels).', 'Create two example projects in the app for it.', 'Choose a course or a manufacturer training.']],
    ['Quote with confidence', ['Prepare standard quotes for three typical jobs.', 'Show labour, material and documentation separately.', 'Use the PDF as a fixed part of the quote.']],
    ['Review and the next 90 days', ['Review the projects of the last weeks: what saved you time, what convinced clients?', 'Write down three goals for the next 90 days.', 'Restart the plan with new goals.']]
  ],
  farben: [
    ['L1', 'brown', '#7A4A21', 'Phase 1'], ['L2', 'black', '#1A1A1A', 'Phase 2'], ['L3', 'grey', '#8E939B', 'Phase 3'], ['N', 'blue', '#2A6FDB', 'Neutral conductor'], ['PE', 'green-yellow', 'url(#sqpe)', 'Protective conductor']
  ],
  normen: [
    ['AREI/RGIE', 'The Belgian electrical code for low-voltage installations (AREI/RGIE) and its current amendments. Check the current text: this app gives typical values only.'],
    ['HD 60364-4-41', 'Protection against electric shock (RCD, tripping conditions)'],
    ['HD 60364-4-43', 'Overcurrent protection of cables and conductors'],
    ['HD 60364-4-443 / -5-534', 'Protection against transient overvoltages, SPD'],
    ['HD 60364-5-52', 'Wiring systems, current-carrying capacity'],
    ['HD 60364-5-53', 'Devices for isolation and control'],
    ['HD 60364-6', 'Initial verification: inspection, measurements, tests'],
    ['NBN EN 50110-1', 'Operation of electrical installations, safety rules'],
    ['NBN EN 61439', 'Low-voltage switchgear and controlgear assemblies (panels)'],
    ['AREI/RGIE: inspection', 'Compulsory inspection by an accredited body before commissioning a new or substantially modified residential installation (typical – verify the current rules)']
  ],
  quer: [
    ['6–13 A', '1.5 mm² (lighting circuits)'], ['16 A', '2.5 mm² (socket circuits; check the installation method, grouping and length)'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40–50 A', '10 mm²'], ['63 A', '16 mm²']
  ]
};
