# BhumiRekha

Version 1.0.1

**See how the land in a district changed over ten years, from free satellite images, in your web browser.**

### [Open the website](https://sohamdas-gis.github.io/bhumirekha/) · [Map your own district](https://sohamdas-gis.github.io/bhumirekha/portal.html)

![BhumiRekha: land change, district by district](og.png)

BhumiRekha compares two Landsat images taken ten years apart. It sorts the land into four classes (vegetation, waterbody, bare land and built-up) and shows what changed. The whole workflow runs in your browser: there is nothing to install, no account and no cost.

## Map a district

1. Open the [portal](https://sohamdas-gis.github.io/bhumirekha/portal.html). The first visit downloads about 60 MB of software into the browser.
2. Search for a district with its state and press **Fetch and prepare**. The portal finds the boundary, picks the clearest pair of images and suggests training samples.
3. Check the samples. **Accept All Suggestions** takes them all at once. Correct or reject the wrong ones, and add your own where a class has too few.
4. Press **Make the maps** to get the land-cover maps and the change between them.
5. Label the test points to measure the accuracy. Suggested labels can be accepted all at once, but the accuracy is then probably too high. Then download the files you want to keep.

A small city takes a few minutes. A large district can take half an hour or more. Keep the tab open while it runs.

## What you get

- Land-cover maps of both years, side by side
- Vegetation (NDVI) and built-up (NDBI) maps, and how they changed
- A transition matrix: how much of each class became another
- Accuracy and kappa, from random test points that you label
- GeoTIFF files for QGIS or ArcGIS, with a record of how each was made

## Example: Jalpaiguri, West Bengal, 2010 to 2020

| | 2010 | 2020 |
|---|---|---|
| Test points | 200 | 400 |
| Overall accuracy | 90.5% | 86.3% |
| Kappa | 0.87 | 0.82 |

The reference labels for these test points were made by AI image interpretation, not by field visits. Most of the mapped built-up growth is not new building: of 50 random pixels mapped as new built-up, 12 were really new. [See the full results](https://sohamdas-gis.github.io/bhumirekha/jalpaiguri/).

## How it works

1. **Images.** Landsat 5, 8 and 9 surface reflectance, close to the same day of the year, from Microsoft Planetary Computer.
2. **Preparation.** Clouds are masked, and haze differences between the two dates are corrected using ground that did not change.
3. **Classification.** One Random Forest finds built-up land from each pixel and its surroundings. A second sorts the rest into three classes.
4. **Change.** The two maps are compared pixel by pixel.
5. **Accuracy.** Test points are random and kept at least 90 m from every training sample.

The analysis is written in Python and runs in the browser through [Pyodide](https://pyodide.org). The Python code is in `engine.zip`.

## Limits

- Use a computer with a current browser, not a phone. It has been tested in Microsoft Edge.
- The study area must be at least 20 km², and the rectangle around it at most about 6,300 km².
- The first year is 2003 to 2016, except 2012, and the second is ten years later, up to 2026. Some cloudy places have no usable pair of images.
- Land that was built-up in the first year but not in the second is not shown as built-up in the first.
- The sample suggestions were developed on one district in eastern India. Check them with extra care elsewhere.
- The maps contain mistakes. Do not use them as proof of ownership or of legal boundaries.

## Your data

Your study areas, samples and maps stay in your browser. They are lost if you clear its data, so download what you need. See the [privacy policy](https://sohamdas-gis.github.io/bhumirekha/privacy.html).

## Credits

- Landsat images: courtesy of the U.S. Geological Survey
- Boundaries and street map: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
- Sentinel-2 images: contains modified Copernicus Sentinel data, from Microsoft Planetary Computer
- Satellite background: [EOxCloudless](https://cloudless.eox.at) 2020 by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), non-commercial use only
- Sample suggestions: [ESA WorldCover 2020](https://esa-worldcover.org/), CC BY 4.0
- Map display: [Leaflet](https://leafletjs.com/), BSD 2-Clause
- The logo and the banner were made with an AI image tool

## Licence and contact

The code is under the [MIT License](LICENSE). Made by Soham Das. Questions and corrections are welcome through the [contact page](https://sohamdas-gis.github.io/bhumirekha/contact.html).
