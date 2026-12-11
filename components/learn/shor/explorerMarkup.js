// components/learn/shor/explorerMarkup.js
//
// The explorer's static markup, from the thesis mockup. explorerEngine.js fills it in.

export const EXPLORER_MARKUP = `
<p class="lede">This is the run Redux's RSA Shor's solver just made. Shor's algorithm picked its own bases a, retrying when one failed; step through the circuit one gate at a time, and click any gate to see what it does and what is inside it.</p>

<div class="controls">
<div class="field"><span class="flabel">Number factored, N</span><span class="aval" id="nVal"></span></div>
</div>
<p class="setup" id="setup"></p>
<p class="srcnote" id="srcNote" hidden></p>
<div class="panel runs">
<h2>The algorithm's attempts</h2>
<p class="sub" style="margin:2px 0 10px">Shor's picked a random base a and ran the circuit with it. When a result couldn't be used, it started over with a new a. These are the attempts from your Redux run; select one to see its circuit below.</p>
<ol class="att" id="att"></ol>
<details class="qasm deeper"><summary>How the simulator runs it</summary><div id="simNote"></div></details>
</div>
<p class="circnote" id="circNote"></p>

<div class="panel circ-panel">
<div class="scroll"><svg class="circ" id="circ" tabindex="0" role="img" aria-label="Shor's algorithm circuit with playhead"></svg></div>
<div class="transport">
<button id="bPrev" aria-label="Previous step">Back</button>
<button id="bPlay" class="primary">Play</button>
<button id="bNext" aria-label="Next step">Next</button>
<input type="range" id="scrub" min="0" value="0" aria-label="Playhead position">
<span class="stepname" id="stepName"></span>
</div>
<div class="probs" id="probs" aria-live="polite">
<div class="ph"><h3>Probabilities after this step</h3><span class="sub">What a measurement here would give, as IBM's simulators show it</span></div>
<div class="pgrid">
<div><div class="plab" id="pcLab"></div><div class="pchart"><div class="pyax" id="pcY"></div><svg id="pcSvg" viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="Probability of each counting-qubit state"></svg><div></div><div class="pxax" id="pcX"></div></div><p class="ptop" id="pcTop"></p></div>
<div><div class="plab" id="pwLab"></div><div id="pwRows"></div></div>
</div>
</div>
</div>


<div class="panel period" id="periodP">
<h2>The repeat hidden in the multiplies</h2>
<div id="periodBody"></div>
</div>

<div class="panel detail" id="detail" hidden>
<div class="ph"><h2 id="dTitle"></h2><button id="dClose">Close</button></div>
<div id="dBody"></div>
</div>
<div class="now" id="now"></div>
<div class="panel math">
<h2 id="mathTitle">From the measurement to the factors</h2>
<div id="math"></div>
</div>

<div class="panel scale" id="scale">
<h2>Why quantum wins eventually</h2>
<p class="finding" id="scHead"></p>
<div class="scctl">
<label for="scBits" class="flabel">Size of the number: <b id="scBitsVal"></b></label>
<input type="range" id="scBits" min="2" max="11" step="0.01" value="11">
<div class="scpre" role="group" aria-label="Preset sizes">
<button data-b="4">N = 15 (4 bits)</button><button data-b="6">N = 55 (6 bits)</button><button data-b="32">32 bits</button><button data-b="829">RSA-250 (829 bits)</button><button data-b="2048">RSA-2048</button>
</div>
</div>
<div class="fig" id="scWrap"><svg id="scFig" role="img" aria-label="Operations needed to factor a number, by size"></svg></div>
<ol class="sckey">
<li><span class="mk on">1</span><span id="scK1">N = 15 ran on IBM's Kingston chip: about 250 gates, clear peaks.</span></li>
<li><span class="mk">2</span><span id="scK2">Our N = 55 circuit on the same chip: about 101,000 gates.</span> That is far above the Shor's line, which counts ideal steps with constants left out (a carefully built circuit for 6 bits still needs thousands of gates), and far above what today's chips can run, so it gave only noise.</li>
<li><span class="mk on">3</span>RSA-250 (829 bits): factored classically in 2020, with about 2,700 core-years of computing.</li>
<li><span class="mk">4</span>RSA-2048: Google's estimate for Shor's, under a week (not yet possible).</li>
<li><span class="band" aria-hidden="true"></span>What today's chips can run, measured on three IBM chips (24 Nov 2026): the peaks fade to near-noise somewhere between about 1,200 and 2,200 two-qubit gates (the darker strip), depending on the chip and the day. Anything above the strip gives only noise.</li>
</ol>
<div class="scroll"><table class="sct" id="scTab"></table></div>
<div class="qsize">
<h3>How big would a quantum computer need to be?</h3>
<div class="tiles">
<div class="tile2 hot"><b>under 1,000,000</b><span>noisy qubits to break a 2048-bit RSA key in under a week (Google's 2025 estimate)</span></div>
<div class="tile2"><b>about 1,000</b><span>physical qubits on the largest machines that can run Shor's today (IBM's Condor chip has 1,121)</span></div>
<div class="tile2"><b>96</b><span>error-corrected (logical) qubits, the most shown working so far (QuEra, 2026)</span></div>
<div class="tile2"><b>18</b><span>qubits in our N = 55 circuit (12 counting, 6 work), with no error correction</span></div>
</div>
<p>Real qubits make mistakes. To run a long circuit like Shor's, a computer groups many noisy <b>physical</b> qubits to act as one reliable <b>logical</b> qubit, checking and fixing errors as it goes. Breaking RSA-2048 needs only about a thousand logical qubits, but keeping them reliable is what pushes the count to about a million physical ones. Our N = 55 run had no error correction at all, which is why it came back as noise.</p>
<p>The gap is about a thousand times today's largest chips, but the estimate keeps shrinking as the methods improve: about a billion qubits (2012), then 20 million (2019), then under a million (2025). That is why RSA is safe today, and why governments and companies are already moving to new, quantum-safe encryption.</p>
</div>
<p class="sub" style="margin-top:10px">Rough growth rates with constants left out, so read the gaps between the lines, not exact counts. The two left-hand dots are a different measure: two-qubit gates in our circuits as compiled for a real chip. Trial division: about 2<sup>n/2</sup> divisions. Best classical (general number field sieve): about exp(1.92 · (ln N)<sup>1/3</sup> (ln ln N)<sup>2/3</sup>) operations. The time column simply divides the operation counts by a billion a second, so it is as rough as they are: RSA-250 shows as about 10<sup>7</sup> years, while the real record took about 2,700 core-years, because real implementations are far better than the bare formula. Shor's: about n<sup>3</sup> logical gate steps (schoolbook arithmetic), before the large overhead of error correction. Dots are real: our compiled circuits on ibm_kingston, the RSA-250 classical record (an 829-bit number, factored in 2020 with about 2,700 core-years of computing spread over many clusters), and Google's 2025 estimate that a 2048-bit RSA number could be factored in under a week with under a million noisy qubits.</p>
</div>

<section class="hwsec" id="hardware" aria-labelledby="hwTitle">
<h2 class="hwtitle" id="hwTitle">Real quantum hardware</h2>
<p class="finding" id="hwHead"></p>
<p class="sub" style="margin:4px 0 0;max-width:80ch">Everything above is the algorithm as textbooks draw it, on a perfect machine. This part shows what happens to the same circuit on a real IBM chip.</p>
<div class="panel chipp" id="chipP">
<div class="ph"><h2 id="chipTitle">The same circuit on a real chip</h2><button id="bChip" aria-expanded="true" aria-controls="chipBody">Hide</button></div>
<p class="sub" id="chipIntro" style="margin:2px 0 0;max-width:80ch"></p>
<div id="chipBody">
<div class="tiles" id="chipTiles"></div>
<h3>Where it runs on the chip</h3>
<p class="sub" id="chipMapNote" style="max-width:80ch">Each dot is a qubit and each line is a wire between two neighbors. A two-qubit gate only works across one of these lines. The qubits this circuit uses are numbered; thicker lines carry more cz gates.</p>
<div class="scroll"><svg id="chipMap" role="img" aria-label="IBM chip qubit map with the qubits this circuit uses highlighted"></svg></div>
<div class="legend chiplg"><span class="dotk ink"></span>counting qubit (measured) <span class="dotk work"></span>work qubit (holds y, never measured) <span class="dotk off"></span>unused</div>
<div id="chipGates">
<h3 id="chipGatesTitle">Every gate, in order</h3>
<p class="same" id="chipSample" hidden></p>
<div class="chipctl">
<div class="seg" role="group" aria-label="Zoom"><button id="zWhole" aria-pressed="true">Whole circuit</button><button id="zIn" aria-pressed="false">Zoom in</button></div>
<label class="chk"><input type="checkbox" id="hlSwap" checked> Highlight swaps</label>
</div>
<p class="sub" style="max-width:80ch;margin:0 0 6px">One row per qubit, in chip order, so qubits that are neighbors on the chip sit next to each other. Hover any gate to see what it is. Orange shows the swaps. Each row is labeled with what it holds when it is measured; the swaps move values from qubit to qubit along the way.</p>
<div class="scroll" id="cmpScroll"><svg id="cmpCirc" role="img" aria-label="The compiled circuit, every gate on every physical qubit"></svg></div>
<ul class="gkey">
<li><b>rz(θ)</b> spins one qubit's phase by the angle θ. It costs nothing on IBM chips: it is done in software.</li>
<li><b>sx</b> is half of a bit flip (√X). Two in a row make one x.</li>
<li><b>x</b> flips 0 and 1.</li>
<li><b>cz</b> flips the sign when both qubits are 1. It is the only two-qubit gate, and the noisiest one, which is why the scaling panel counts these.</li>
<li><span class="swk"></span><b>swap</b> (orange) is three cz gates with sx between them. It trades two neighbors' values so that qubits that need to interact end up side by side.</li>
</ul>
<p class="same"><b>Same answer.</b> Every gate in the textbook circuit above has been rebuilt from these few kinds of gate. On a perfect machine this circuit gives exactly the textbook circuit's peaks; on the real chip, each of these gates adds a little noise.</p>
<details class="qasm" id="qasmBox"><summary id="qasmSum">Show the file (OpenQASM 3)</summary><pre id="qasmTxt"></pre></details>
</div>
<p class="same" id="chipBig" hidden></p>
</div>
</div>
</section>

<p class="foot">Where this comes from: the run is the one from the Redux page that linked here, made on a quantum simulator, and the decoding above repeats its arithmetic from the same a and x. The real-hardware results and chip circuits were recorded on IBM's quantum computers and saved with the page.</p>
`;
