/* Inhalte der Bonus-Bereiche (Störungs-Kompass, 23 Stolperfallen, 90-Tage-Fahrplan, Nachschlagen). Technische Aussagen als Orientierung; verbindlich sind Normen und Herstellerangaben. */
window.SQC = {
  protokoll: [
    { t: 'Ask about the problem', d: 'Take a moment to ask what happened before you open the panel. A clear description helps you find the fault faster.', pts: ['What stops working: one device, one circuit, or everything? When did it start? Did it happen suddenly or develop over time?', 'Did anything happen just before it started, such as a renovation, a storm, water exposure, or a new device being connected?', 'Does a breaker or RCD trip, or is there simply no voltage at the device?', 'Pull the wiring diagram, parts list and the last test report; compare them with the installation.'] },
    { t: 'Make the work area safe', d: 'Only a licensed electrician should work on the installation. Follow the five safety rules in DIN VDE 0105-100 before working on de-energized parts.', pts: ['De-energize the circuit by disconnecting all poles.', 'Lock out and tag the disconnect to keep anyone from turning it back on.', 'Verify that all poles are de-energized with a two-pole voltage tester. Check the tester on a known live source before and after the test.', 'Apply grounds and short-circuit connections where the installation requires them.', 'Cover adjacent live parts or put barriers around them.'] },
    { t: 'Visual inspection', d: 'You can spot many faults before you take a measurement.', pts: ['Look for discoloration, scorch marks, and melted terminals. Check for a burning smell.', 'Check the position of each breaker and RCD. Has any device tripped?', 'Look for loose terminals, disconnected conductors, pinched wires, and rodent damage.', 'Check inside the enclosure for moisture, dust, and insects.', 'Do the labels match the installation?'] },
    { t: 'Narrow down the fault', d: 'Check the midpoint of the suspect section. Repeat on the half that contains the fault.', pts: ['Follow the circuit from the supply through the protective device, wiring, and switching device to the load.', 'Disconnect the circuit at its midpoint, such as a junction box or terminal. Test each half.', 'If an RCD trips, switch the circuits back on one at a time until the RCD trips again.', 'For control circuits, check the inputs, coil, auxiliary contacts, and output separately.'] },
    { t: 'Take measurements', d: 'Use measurements to confirm the fault. Use test instruments that meet DIN EN 61557. Check that each instrument works before every measurement.', pts: ['Measure voltage between L–N, L–PE, and N–PE. For a three-phase supply, also measure L–L.', 'Measure continuity and resistance only when the circuit is de-energized.', 'Disconnect loads and electronics first. Test insulation resistance at 500 V DC for circuits with a rated voltage up to 500 V. The minimum reference value in DIN VDE 0100-600 is 1 MΩ.', 'If you suspect a cable run is too long, measure fault loop impedance and verify that the protective device will trip within the required time.', 'Measure the RCD trip current and trip time in addition to pressing the test button.'] },
    { t: 'Fix the fault', d: 'Find and fix what caused the symptom.', pts: ['Replace the failed component with one of equal or better quality and the same electrical ratings.', 'Never increase a breaker\'s current rating to keep it from tripping.', 'Tighten terminals to the specified torque.', 'Find out whether overload, moisture, heat, or vibration caused the failure so you can prevent it from happening again.'] },
    { t: 'Test and document the repair', d: 'The job is complete once you’ve tested the repair.', pts: ['Test the affected circuits for proper operation. Repeat the measurements.', 'Test the RCD with its button and a test instrument. Record the insulation resistance and ground conductor measurements again.', 'Update the diagram and the labeling; take before and after photos.', 'Complete the test report. Tell the operator what you found and what you changed.'] }
  ],
  fehler: [
    ['Starting work without checking for voltage', 'This is the most common and most dangerous mistake.', 'Follow the five safety rules. Use a two-pole voltage tester. Check it on a known live source before and after the measurement.'],
    ['Skipping the diagram check', 'Diagrams are often out of date, so you end up looking in the wrong place.', 'Spot-check the wiring on site against the diagram. Mark any differences, then update the diagram.'],
    ['Fixing only the symptom', 'The breaker trips, so someone installs a larger one.', 'Never increase the current rating without checking the conductor cross-section and how the wiring is installed. Find the cause of the overload.'],
    ['Repeatedly resetting an RCD', 'Repeated resets can mask an insulation fault.', 'Switch off the circuits one at a time. Measure insulation resistance. Unplug loads individually.'],
    ['Mixing up neutrals between RCD circuits', 'A shared neutral (N) downstream of two RCDs can trip both.', 'Each RCD-protected circuit needs its own N. Check the neutral block for jumpers and crossed neutral connections.'],
    ['Testing continuity on a live circuit', 'You can get false readings, damage the meter, or get hurt.', 'De-energize the circuit and verify the absence of voltage before measuring continuity or resistance.'],
    ['Testing insulation with electronics connected', 'Surge protective devices, power supplies, and dimmers can distort the readings. The test can also damage them.', 'Disconnect the loads, SPD, and electronics before measuring insulation resistance.'],
    ['Overlooking loose terminals', 'Loose connections heat up, and the problem may only show up under load.', 'Check the terminal torque. Look for discoloration. Use a thermal camera to check for hot spots under load.'],
    ['Trusting the meter without checking it', 'A dead battery, a damaged test lead, or the wrong range can give you a bad reading.', 'Inspect the test leads. Check the meter on a known source before taking a measurement.'],
    ['Making several changes at once', 'Afterward, it’s hard to tell which change fixed the problem.', 'Make one change. Test it and record the result before making the next change.'],
    ['Skipping the conversation with the operator', 'You miss clues about when the problem started and what happened just before it.', 'Always ask the questions in step 1 of the Troubleshooting Guide and write down the answers.'],
    ['Choosing the wrong trip curve', 'A breaker with a C trip curve on a long cable run can take too long to trip during a fault.', 'Measure the loop impedance and prove the disconnection condition; choose a trip curve that suits the load.'],
    ['Skipping the phase rotation check', 'A motor can run backward, a pump can fail to move fluid, or a fan can provide too little cooling.', 'Check phase rotation with a phase rotation tester before starting the motor for the first time.'],
    ['Using the wrong contactor coil voltage', 'A 24 V contactor on 230 V burns out; a 230 V contactor on 24 V does not pull in.', 'Check that the coil voltage marked on the contactor matches the control voltage.'],
    ['Mixing up normally open and normally closed contacts', 'The circuit operates incorrectly. The emergency stop may fail, or the interlock may be lost.', 'Check the markings on both the diagram and the device. 13/14 is normally open. 21/22 is normally closed.'],
    ['Setting motor protection to maximum', 'The motor loses its overload protection.', 'Use the motor nameplate current to set the overload protection.'],
    ['Skipping the ground continuity test', 'A broken ground conductor (PE) can go unnoticed during normal operation.', 'Use a low-resistance test to check ground continuity between the panel, the enclosure, and the connected loads per DIN VDE 0100-600.'],
    ['Leaving the control circuit without separate protection', 'A control circuit fault can take the entire outgoing circuit offline.', 'Provide separate protection for control circuits. Use a breaker sized for the control transformer or power supply and its wiring.'],
    ['Skipping pushbutton and emergency stop tests', 'Dirty contact blocks can cause intermittent faults.', 'Operate each contact block and check it for continuity. Replace any suspect block.'],
    ['Overlooking voltage drop', 'Long runs with undersized conductors can cause equipment to run poorly or shut down.', 'Measure or calculate the voltage drop; as a rule of thumb, DIN 18015-1 allows at most 3 % from the meter.'],
    ['Mixing circuits', 'Two circuits share N or PE in one cable; the RCD trips for no obvious reason.', 'Use a separate set of conductors for each circuit. Keep neutral and ground connections clearly separated at the N and PE terminal blocks.'],
    ['Skipping the documentation', 'The next person has to start troubleshooting from scratch.', 'Add photos, readings, and changes to the test record right away. Update the affected labels.'],
    ['Restoring power without a functional test', 'If the repair is incomplete, the fault can return. The customer may be the first to notice.', 'Before handover, test the equipment’s operation, test the RCD, and review the results with the operator.']
  ],
  plan: [
    ['Review your recent work', ['Photograph three of your recent jobs. Look at each one the way a customer would. What stands out?', 'Open the sample project in the app. Then create a project of your own.', 'Enter your name, company, and address in the title block.']],
    ['Build a standard breaker panel', ['Recreate a typical single-family home breaker panel as a project in the app.', 'Choose the row count and width to leave about 20 % of the panel space free.', 'Duplicate the project to use it as a template.']],
    ['Send your first PDF', ['Export the PDF and review it closely. Is everything easy to read?', 'Include the PDF the next time you send project documents to a customer or your supervisor.', 'Write down the feedback you get.']],
    ['Bill of materials and quote', ['Use the bill of materials to request pricing from your electrical supplier.', 'Add the manufacturer and part number to each device entry.', 'Write a quote and attach the panel layout.']],
    ['Labeling and organization', ['Give every circuit a clear label.', 'Check that the labels in the panel match the ones in the app.', 'Set a labeling standard you can use on every job.']],
    ['Testing and measurement', ['Repeat the insulation resistance, ground continuity, and RCD tests per DIN VDE 0100-600.', 'Record the readings in your own test report.', 'Have your meter calibrated if it\'s due.']],
    ['Practice with control circuits', ['Build a seal-in circuit in the contactor simulator. Run it with and without a fault.', 'Simulate a reversing circuit with and without an interlock.', 'Draw a diagram of an actual control circuit from your workplace.']],
    ['Troubleshooting with the Troubleshooting Compass', ['Use the seven steps on your next three service calls.', 'After each call, describe the cause of the fault in two sentences.', 'Add pitfalls you\'ve run into to the list.']],
    ['Audit a panel with the 23 pitfalls', ['Check one of your panels against the list of 23 pitfalls.', 'For each issue, include a photo and describe the fix.', 'Use your findings to build your own checklist.']],
    ['Customer communication', ['Include before-and-after photos and a PDF with every job.', 'Walk the customer through what you built in plain English.', 'Ask for brief feedback or a referral.']],
    ['Choose a specialty', ['Choose an area to develop (EV charging, solar PV, building automation, or control panel construction).', 'Create two sample projects in the app for that specialty.', 'Choose a continuing education course or a manufacturer\'s training session.']],
    ['Quote jobs with confidence', ['Prepare quote templates for three common jobs.', 'List labor, materials, and documentation separately.', 'Include your PDF with every quote.']],
    ['Review and plan the next 90 days', ['Review every project from the past few weeks. What saved you time? What won customers over?', 'Write down three goals for the next 90 days.', 'Run through the plan again with your new goals.']]
  ],
  farben: [
    ['L1', 'brown', '#7A4A21', 'Line 1'], ['L2', 'black', '#1A1A1A', 'Line 2'], ['L3', 'gray', '#8E939B', 'Line 3'], ['N', 'blue', '#2A6FDB', 'Neutral conductor'], ['PE', 'Green-yellow', 'url(#sqpe)', 'Ground conductor']
  ],
  serien: [
    ['ABB S200 / S200M', 'Circuit breakers with a rated breaking capacity (interrupting rating) of 6 and 10 kA, respectively.'],
    ['Hager HTN', 'Selective main circuit breakers for DIN rail mounting.'],
    ['Siemens SENTRON 5SV1', 'Compact 1P+N RCBO (combined RCD and breaker) in a single module.'],
    ['Doepke DFS', 'RCDs (residual-current devices). Choose Type A, F, or B based on the connected equipment.'],
    ['Eaton xPole / FAZ', 'Circuit breakers, including the FAZ series for applications that need a higher breaking capacity.'],
    ['Schneider Electric Acti9 iC60', 'Modular circuit breakers.'],
    ['Legrand DX³', 'Circuit breakers, including models with a 10 kA breaking capacity.']
  ],
  normen: [
    ['DIN VDE 0100-410', 'Protection against electric shock (RCDs and disconnection requirements)'],
    ['DIN VDE 0100-430', 'Overcurrent protection for cables and conductors'],
    ['DIN VDE 0100-443 / -534', 'Protection against transient overvoltages with surge protective devices (SPDs)'],
    ['DIN VDE 0100-520', 'Wiring systems and conductor ampacity'],
    ['DIN VDE 0100-537', 'Devices for isolation and switching'],
    ['DIN VDE 0100-600', 'Initial verification by inspection, measurement, and functional testing'],
    ['DIN VDE 0105-100', 'Operation of electrical installations and the five safety rules'],
    ['VDE-AR-N 4100 / local TAB', 'Utility service connection and meter location. Coordinate the meter compartment, BKE, and space for the APZ with the utility.'],
    ['DIN 18015-2', 'Minimum electrical provisions for residential buildings. Check the number of circuits and how they\'re assigned based on the home\'s layout and use.'],
    ['DIN 18015-1 through -3', 'Residential electrical installations, including planning, equipment, and cable routing'],
    ['DIN EN 61439', 'Low-voltage switchgear and controlgear assemblies (breaker panels and control panels)'],
    ['DIN VDE 0293-308', 'Conductor identification by color (brown, black, gray, blue, green-yellow)'],
    ['DGUV Vorschrift 3', 'Testing fixed electrical installations in the workplace']
  ],
  quer: [
    ['6–13 A', '1.5 mm²'], ['16 A', '2.5 mm² (1.5 mm² only if the installation method allows it)'], ['20 A', '2.5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² if the installation method allows it)']
  ]
};
