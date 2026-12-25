// All 118 elements. Weights: CIAAW abridged standard atomic weights 2024 (radioactive elements: mass number of a long-lived
// isotope in brackets, IUPAC 2022 table). Other properties: PubChem periodic table (public domain).
export const CATS = ["Nonmetal", "Noble gas", "Alkali metal", "Alkaline earth metal", "Metalloid", "Halogen", "Post-transition metal", "Transition metal", "Lanthanide", "Actinide"];
export type Element = { z: number; sym: string; name: string; weight: string; mass: number; cat: number; config: string; en: string; ox: string; phase: string; melt: number | null; boil: number | null; density: string; year: string; group: number | null; period: number; row: number; col: number };
// symbol|name|weight|category|configuration|electronegativity|oxidation states|phase|melting K|boiling K|density g/cm3|discovered
const RAW = `H|Hydrogen|1.0080|0|1s1|2.2|+1,-1|G|13.81|20.28|0.00008988|1766
He|Helium|4.0026|1|1s2||0|G|0.95|4.22|0.0001785|1868
Li|Lithium|6.94|2|[He] 2s1|0.98|+1|S|453.65|1615|0.534|1817
Be|Beryllium|9.0122|3|[He] 2s2|1.57|+2|S|1560|2744|1.85|1798
B|Boron|10.81|4|[He] 2s2 2p1|2.04|+3|S|2348|4273|2.37|1808
C|Carbon|12.011|0|[He] 2s2 2p2|2.55|+4,+2,-4|S|3823|4098|2.267|Ancient
N|Nitrogen|14.007|0|[He] 2s2 2p3|3.04|+5,+4,+3,+2,+1,-1,-2,-3|G|63.15|77.36|0.0012506|1772
O|Oxygen|15.999|0|[He] 2s2 2p4|3.44|-2|G|54.36|90.2|0.001429|1774
F|Fluorine|18.998|5|[He] 2s2 2p5|3.98|-1|G|53.53|85.03|0.001696|1886
Ne|Neon|20.180|1|[He] 2s2 2p6||0|G|24.56|27.07|0.0008999|1898
Na|Sodium|22.990|2|[Ne] 3s1|0.93|+1|S|370.95|1156|0.97|1807
Mg|Magnesium|24.305|3|[Ne] 3s2|1.31|+2|S|923|1363|1.74|1808
Al|Aluminum|26.982|6|[Ne] 3s2 3p1|1.61|+3|S|933.437|2792|2.7|1825
Si|Silicon|28.085|4|[Ne] 3s2 3p2|1.9|+4,+2,-4|S|1687|3538|2.3296|1854
P|Phosphorus|30.974|0|[Ne] 3s2 3p3|2.19|+5,+3,-3|S|317.3|553.65|1.82|1669
S|Sulfur|32.06|0|[Ne] 3s2 3p4|2.58|+6,+4,-2|S|388.36|717.75|2.067|Ancient
Cl|Chlorine|35.45|5|[Ne] 3s2 3p5|3.16|+7,+5,+1,-1|G|171.65|239.11|0.003214|1774
Ar|Argon|39.95|1|[Ne] 3s2 3p6||0|G|83.8|87.3|0.0017837|1894
K|Potassium|39.098|2|[Ar] 4s1|0.82|+1|S|336.53|1032|0.89|1807
Ca|Calcium|40.078|3|[Ar] 4s2|1|+2|S|1115|1757|1.54|1808
Sc|Scandium|44.956|7|[Ar] 3d1 4s2|1.36|+3|S|1814|3109|2.99|1879
Ti|Titanium|47.867|7|[Ar] 3d2 4s2|1.54|+4,+3,+2|S|1941|3560|4.5|1791
V|Vanadium|50.942|7|[Ar] 3d3 4s2|1.63|+5,+4,+3,+2|S|2183|3680|6|1801
Cr|Chromium|51.996|7|[Ar] 3d5 4s1|1.66|+6,+3,+2|S|2180|2944|7.15|1797
Mn|Manganese|54.938|7|[Ar] 3d5 4s2|1.55|+7,+4,+3,+2|S|1519|2334|7.3|1774
Fe|Iron|55.845|7|[Ar] 3d6 4s2|1.83|+3,+2|S|1811|3134|7.874|Ancient
Co|Cobalt|58.933|7|[Ar] 3d7 4s2|1.88|+3,+2|S|1768|3200|8.86|1735
Ni|Nickel|58.693|7|[Ar] 3d8 4s2|1.91|+3,+2|S|1728|3186|8.912|1751
Cu|Copper|63.546|7|[Ar] 3d10 4s1|1.9|+2,+1|S|1357.77|2835|8.933|Ancient
Zn|Zinc|65.38|7|[Ar] 3d10 4s2|1.65|+2|S|692.68|1180|7.134|1746
Ga|Gallium|69.723|6|[Ar] 3d10 4s2 4p1|1.81|+3|S|302.91|2477|5.91|1875
Ge|Germanium|72.630|4|[Ar] 3d10 4s2 4p2|2.01|+4,+2|S|1211.4|3106|5.323|1886
As|Arsenic|74.922|4|[Ar] 3d10 4s2 4p3|2.18|+5,+3,-3|S|1090|887|5.776|Ancient
Se|Selenium|78.971|0|[Ar] 3d10 4s2 4p4|2.55|+6,+4,-2|S|493.65|958|4.809|1817
Br|Bromine|79.904|5|[Ar] 3d10 4s2 4p5|2.96|+5,+1,-1|L|265.95|331.95|3.11|1826
Kr|Krypton|83.798|1|[Ar] 3d10 4s2 4p6|3|0|G|115.79|119.93|0.003733|1898
Rb|Rubidium|85.468|2|[Kr] 5s1|0.82|+1|S|312.46|961|1.53|1861
Sr|Strontium|87.62|3|[Kr] 5s2|0.95|+2|S|1050|1655|2.64|1790
Y|Yttrium|88.906|7|[Kr] 4d1 5s2|1.22|+3|S|1795|3618|4.47|1794
Zr|Zirconium|91.222|7|[Kr] 4d2 5s2|1.33|+4|S|2128|4682|6.52|1789
Nb|Niobium|92.906|7|[Kr] 4d4 5s1|1.6|+5,+3|S|2750|5017|8.57|1801
Mo|Molybdenum|95.95|7|[Kr] 4d5 5s1|2.16|+6|S|2896|4912|10.2|1778
Tc|Technetium|[97]|7|[Kr] 4d5 5s2|1.9|+7,+6,+4|S|2430|4538|11|1937
Ru|Ruthenium|101.07|7|[Kr] 4d7 5s1|2.2|+3|S|2607|4423|12.1|1827
Rh|Rhodium|102.91|7|[Kr] 4d8 5s1|2.28|+3|S|2237|3968|12.4|1803
Pd|Palladium|106.42|7|[Kr] 4d10|2.2|+3,+2|S|1828.05|3236|12|1803
Ag|Silver|107.87|7|[Kr] 4d10 5s1|1.93|+1|S|1234.93|2435|10.501|Ancient
Cd|Cadmium|112.41|7|[Kr] 4d10 5s2|1.69|+2|S|594.22|1040|8.69|1817
In|Indium|114.82|6|[Kr] 4d10 5s2 5p1|1.78|+3|S|429.75|2345|7.31|1863
Sn|Tin|118.71|6|[Kr] 4d10 5s2 5p2|1.96|+4,+2|S|505.08|2875|7.287|Ancient
Sb|Antimony|121.76|4|[Kr] 4d10 5s2 5p3|2.05|+5,+3,-3|S|903.78|1860|6.685|Ancient
Te|Tellurium|127.60|4|[Kr] 4d10 5s2 5p4|2.1|+6,+4,-2|S|722.66|1261|6.232|1782
I|Iodine|126.90|5|[Kr] 4d10 5s2 5p5|2.66|+7,+5,+1,-1|S|386.85|457.55|4.93|1811
Xe|Xenon|131.29|1|[Kr] 4d10 5s2 5p6|2.6|0|G|161.36|165.03|0.005887|1898
Cs|Cesium|132.91|2|[Xe] 6s1|0.79|+1|S|301.59|944|1.93|1860
Ba|Barium|137.33|3|[Xe] 6s2|0.89|+2|S|1000|2170|3.62|1808
La|Lanthanum|138.91|8|[Xe] 5d1 6s2|1.1|+3|S|1191|3737|6.15|1839
Ce|Cerium|140.12|8|[Xe] 4f1 5d1 6s2|1.12|+4,+3|S|1071|3697|6.77|1803
Pr|Praseodymium|140.91|8|[Xe] 4f3 6s2|1.13|+3|S|1204|3793|6.77|1885
Nd|Neodymium|144.24|8|[Xe] 4f4 6s2|1.14|+3|S|1294|3347|7.01|1885
Pm|Promethium|[145]|8|[Xe] 4f5 6s2||+3|S|1315|3273|7.26|1945
Sm|Samarium|150.36|8|[Xe] 4f6 6s2|1.17|+3,+2|S|1347|2067|7.52|1879
Eu|Europium|151.96|8|[Xe] 4f7 6s2||+3,+2|S|1095|1802|5.24|1901
Gd|Gadolinium|157.25|8|[Xe] 4f7 5d1 6s2|1.2|+3|S|1586|3546|7.9|1880
Tb|Terbium|158.93|8|[Xe] 4f9 6s2||+3|S|1629|3503|8.23|1843
Dy|Dysprosium|162.50|8|[Xe] 4f10 6s2|1.22|+3|S|1685|2840|8.55|1886
Ho|Holmium|164.93|8|[Xe] 4f11 6s2|1.23|+3|S|1747|2973|8.8|1878
Er|Erbium|167.26|8|[Xe] 4f12 6s2|1.24|+3|S|1802|3141|9.07|1843
Tm|Thulium|168.93|8|[Xe] 4f13 6s2|1.25|+3|S|1818|2223|9.32|1879
Yb|Ytterbium|173.05|8|[Xe] 4f14 6s2||+3,+2|S|1092|1469|6.9|1878
Lu|Lutetium|174.97|8|[Xe] 4f14 5d1 6s2|1.27|+3|S|1936|3675|9.84|1907
Hf|Hafnium|178.49|7|[Xe] 4f14 5d2 6s2|1.3|+4|S|2506|4876|13.3|1923
Ta|Tantalum|180.95|7|[Xe] 4f14 5d3 6s2|1.5|+5|S|3290|5731|16.4|1802
W|Tungsten|183.84|7|[Xe] 4f14 5d4 6s2|2.36|+6|S|3695|5828|19.3|1783
Re|Rhenium|186.21|7|[Xe] 4f14 5d5 6s2|1.9|+7,+6,+4|S|3459|5869|20.8|1925
Os|Osmium|190.23|7|[Xe] 4f14 5d6 6s2|2.2|+4,+3|S|3306|5285|22.57|1803
Ir|Iridium|192.22|7|[Xe] 4f14 5d7 6s2|2.2|+4,+3|S|2719|4701|22.42|1803
Pt|Platinum|195.08|7|[Xe] 4f14 5d9 6s1|2.28|+4,+2|S|2041.55|4098|21.46|1735
Au|Gold|196.97|7|[Xe] 4f14 5d10 6s1|2.54|+3,+1|S|1337.33|3129|19.282|Ancient
Hg|Mercury|200.59|7|[Xe] 4f14 5d10 6s2|2|+2,+1|L|234.32|629.88|13.5336|Ancient
Tl|Thallium|204.38|6|[Xe] 4f14 5d10 6s2 6p1|1.62|+3,+1|S|577|1746|11.8|1861
Pb|Lead|207.2|6|[Xe] 4f14 5d10 6s2 6p2|2.33|+4,+2|S|600.61|2022|11.342|Ancient
Bi|Bismuth|208.98|6|[Xe] 4f14 5d10 6s2 6p3|2.02|+5,+3|S|544.55|1837|9.807|1753
Po|Polonium|[209]|4|[Xe] 4f14 5d10 6s2 6p4|2|+4,+2|S|527|1235|9.32|1898
At|Astatine|[210]|5|[Xe] 4f14 5d10 6s2 6p5|2.2|+7,+5,+3,+1,-1|S||||1940
Rn|Radon|[222]|1|[Xe] 4f14 5d10 6s2 6p6||0|G|202|211.45|0.00973|1900
Fr|Francium|[223]|2|[Rn] 7s1|0.7|+1|S||||1939
Ra|Radium|[226]|3|[Rn] 7s2|0.9|+2|S|973|1413|5|1898
Ac|Actinium|[227]|9|[Rn] 6d1 7s2|1.1|+3|S|1324|3471|10.07|1899
Th|Thorium|232.04|9|[Rn] 6d2 7s2|1.3|+4|S|2023|5061|11.72|1828
Pa|Protactinium|231.04|9|[Rn] 5f2 6d1 7s2|1.5|+5,+4|S|1845||15.37|1913
U|Uranium|238.03|9|[Rn] 5f3 6d1 7s2|1.38|+6,+5,+4,+3|S|1408|4404|18.95|1789
Np|Neptunium|[237]|9|[Rn] 5f4 6d1 7s2|1.36|+6,+5,+4,+3|S|917|4175|20.25|1940
Pu|Plutonium|[244]|9|[Rn] 5f6 7s2|1.28|+6,+5,+4,+3|S|913|3501|19.84|1940
Am|Americium|[243]|9|[Rn] 5f7 7s2|1.3|+6,+5,+4,+3|S|1449|2284|13.69|1944
Cm|Curium|[247]|9|[Rn] 5f7 6d1 7s2|1.3|+3|S|1618|3400|13.51|1944
Bk|Berkelium|[247]|9|[Rn] 5f9 7s2|1.3|+4,+3|S|1323||14|1949
Cf|Californium|[251]|9|[Rn] 5f10 7s2|1.3|+3|S|1173|||1950
Es|Einsteinium|[252]|9|[Rn] 5f11 7s2|1.3|+3|S|1133|||1952
Fm|Fermium|[257]|9|[Rn] 5f12 7s2|1.3|+3|S|1800|||1952
Md|Mendelevium|[258]|9|[Rn] 5f13 7s2|1.3|+3,+2|S|1100|||1955
No|Nobelium|[259]|9|[Rn] 5f14 7s2|1.3|+3,+2|S|1100|||1957
Lr|Lawrencium|[262]|9|[Rn] 5f14 7s2 7p1|1.3|+3|S|1900|||1961
Rf|Rutherfordium|[267]|7|[Rn] 5f14 6d2 7s2||+4|?||||1964
Db|Dubnium|[268]|7|[Rn] 5f14 6d3 7s2||+5,+4,+3|?||||1967
Sg|Seaborgium|[269]|7|[Rn] 5f14 6d4 7s2||+6,+5,+4,+3,0|?||||1974
Bh|Bohrium|[270]|7|[Rn] 5f14 6d5 7s2||+7,+5,+4,+3|?||||1976
Hs|Hassium|[269]|7|[Rn] 5f14 6d6 7s2||+8,+6,+5,+4,+3,+2|?||||1984
Mt|Meitnerium|[277]|7|[Rn] 5f14 6d7 7s2||+9,+8,+6,+4,+3,+1|?||||1982
Ds|Darmstadtium|[281]|7|[Rn] 5f14 6d8 7s2||+8,+6,+4,+2,0|?||||1994
Rg|Roentgenium|[282]|7|[Rn] 5f14 6d9 7s2||+5,+3,+1,-1|?||||1994
Cn|Copernicium|[285]|7|[Rn] 5f14 6d10 7s2||+2,+1,0|?||||1996
Nh|Nihonium|[286]|6|[Rn] 5f14 6d10 7s2 7p1|||?||||2004
Fl|Flerovium|[290]|6|[Rn] 5f14 6d10 7s2 7p2||+6,+4,+2,+1,0|?||||1998
Mc|Moscovium|[290]|6|[Rn] 5f14 6d10 7s2 7p3||+3,+1|?||||2003
Lv|Livermorium|[293]|6|[Rn] 5f14 6d10 7s2 7p4||+4,+2,-2|?||||2000
Ts|Tennessine|[294]|5|[Rn] 5f14 6d10 7s2 7p5||+5,+3,+1,-1|?||||2010
Og|Oganesson|[294]|1|[Rn] 5f14 6d10 7s2 7p6||+6,+4,+2,+1,0,-1|?||||2006`;
const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
export const ELEMENTS: Element[] = RAW.split("\n").map((l, i) => {
  const z = i + 1, [sym, name, weight, cat, config, en, ox, ph, melt, boil, density, year] = l.split("|");
  const period = NOBLE.findIndex((n) => z <= n), before = z - NOBLE[period - 1], left = NOBLE[period] - z;
  const f = +cat >= 8, s = before <= 2 && z !== 2; // f block sits in its own two rows
  const group = f ? null : s ? before : 18 - left;
  return { z, sym, name, weight, mass: parseFloat(weight.replace("[", "")), cat: +cat, config, en, ox: ox.replace(/,/g, ", ").replace(/-/g, "\u2212"), phase: { S: "Solid", L: "Liquid", G: "Gas" }[ph] ?? "Not measured", melt: melt ? +melt : null, boil: boil ? +boil : null, density, year, group, period, row: f ? period + 3 : period, col: f ? before : group! };
});
export const BY_SYMBOL: Record<string, Element> = Object.fromEntries(ELEMENTS.map((e) => [e.sym, e]));
