# Texture planetarie — crediti e licenze

Mappe usate per la resa 3D fotorealistica di Terra e Luna nella sezione
**Cosmo 3D** (visore dei corpi celesti):

| File                 | Contenuto                          |
|----------------------|------------------------------------|
| `earth_day.jpg`      | Terra — mappa diurna (Blue Marble) |
| `earth_clouds.png`   | Terra — strato di nuvole (alpha)   |
| `earth_lights.png`   | Terra — luci notturne delle città  |
| `earth_normal.jpg`   | Terra — normal map (rilievo)       |
| `earth_specular.jpg` | Terra — specular map (oceani)      |
| `moon.jpg`           | Luna — superficie                  |

**Provenienza**: raccolta texture planetarie del progetto **three.js**
(`examples/textures/planets`), a loro volta derivate da immagini pubbliche
**NASA** (Visible Earth / Blue Marble). Immagini di dominio pubblico NASA,
usate a scopo didattico/illustrativo per la tesi.

## Mondi dal vero (`textures/mondi/`, dalla v364)

Ogni mappa è stata ridotta, orientata allo stesso modo, in alcuni casi ritoccata nella saturazione, e convertita in WebP. La grana finissima che si vede da vicino
è aggiunta dal programma e non sta nella mappa. Le mappe segnate «pacchetto» sono arrivate attraverso
[wakusei-planets](https://www.npmjs.com/package/@johnmorrisdotca/wakusei-planets) (codice MIT), che ne documenta l'origine; le altre dai siti NASA.

| File | Origine | Licenza e crediti |
|---|---|---|
| `terra` | Blue Marble Next Generation, settembre 2004 | dominio pubblico · NASA Earth Observatory (Reto Stöckli) |
| `luna`, `luna_n` | CGI Moon Kit: colore LROC, rilievo LOLA (da qui le normali) | dominio pubblico · NASA Scientific Visualization Studio (Ernie Wright, Noah Petro) |
| `mercurio` | PIA15063, MESSENGER | dominio pubblico · NASA/JHUAPL/Carnegie |
| `venere_radar` | PIA00255 e PIA00256, radar Magellan | dominio pubblico · NASA/JPL |
| `marte` (pacchetto) | mosaico Viking MDIM 2.1 | dominio pubblico · NASA/JPL/USGS |
| `giove` | PIA07782, Cassini, dicembre 2000 | dominio pubblico · NASA/JPL/Space Science Institute |
| **`saturno`** (pacchetto) | mappa di [Solar System Scope](https://www.solarsystemscope.com/textures/); calotte polari da [«Saturn»](https://sketchfab.com/3d-models/saturn-c09a1970148c43ad99db134a9d6d00b5) di Nestaeric | **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** · Solar System Scope; Nestaeric · modificata: ridimensionata, poli riproiettati |
| `anelli` (pacchetto) | PIA07874, da PIA06175, Cassini | dominio pubblico · NASA/JPL/Space Science Institute |
| `io`, `europa`, `ganimede`, `callisto` (pacchetto) | mosaici Voyager e Galileo | dominio pubblico · NASA/JPL/USGS Astrogeology |
| `encelado`, `teti`, `dione`, `rea`, `giapeto` | PIA18435, 18439, 18434, 18438, 18436, Cassini | dominio pubblico · NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute (Paul Schenk) |
| `mimas` (pacchetto) | PIA12780, Cassini | dominio pubblico · NASA/JPL/Space Science Institute |
| `febe`, `titano_ir` (pacchetto) | mosaici Cassini ISS | dominio pubblico · NASA/JPL-Caltech/Space Science Institute |
| `ariel`, `miranda`, `umbriel`, `titania`, `oberon` (pacchetto) | mosaici Voyager 2; le zone mai fotografate sono state completate da chi ha preparato il pacchetto | dominio pubblico · NASA/JPL/USGS (Tammy Becker) |
| `tritone` | PIA18668, Voyager 2 | dominio pubblico · NASA/JPL-Caltech/Lunar and Planetary Institute (Paul Schenk) |
| `plutone` | PIA11707, New Horizons | dominio pubblico · NASA/JHUAPL/SwRI |
| `caronte` (pacchetto) | mosaico New Horizons | dominio pubblico · NASA/JHUAPL/SwRI/USGS |
| `cerere`, `vesta` (pacchetto) | mosaici Dawn | NASA/JPL-Caltech/UCLA/MPS/DLR/IDA |
| `fobos`, `deimos` (pacchetto) | mosaici Viking (Fobos anche Mars Express) | dominio pubblico · USGS Astrogeology |
| `vialattea`, `stelle.bin` | dati di [d3-celestial](https://github.com/ofrohn/d3-celestial) (Olaf Frohn): contorni della Via Lattea e stelle fino alla magnitudine 7,5 dal catalogo Hipparcos (ESA) | BSD-3-Clause · Olaf Frohn |

Non vengono da mappe: il Sole (calcolato), Urano e Nettuno (sfumature disegnate con i colori corretti di Irwin e colleghi), le nubi di Venere e la foschia di Titano.

### Licenza dei dati di d3-celestial (BSD-3-Clause)

```
Copyright (c) 2015, Olaf Frohn
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```
