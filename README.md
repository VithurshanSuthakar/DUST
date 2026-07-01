# DUST: Dual-Use Star Tracker Dataset

Official project page repository for the paper **"An On-Orbit Star Tracker Benchmark for Resident Space Object Detection and Attitude Estimation"**, published in *Scientific Data* (2026).

<p align="center">
  <a href="https://doi.org/10.1038/s41597-026-07736-9"><img src="https://img.shields.io/badge/Paper-Scientific%20Data-b31b1b" alt="Paper DOI"></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://vithurshansuthakar.github.io/DUST/"><img src="https://img.shields.io/badge/Project-Webpage-1f4e79" alt="Project Webpage"></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://doi.org/10.5281/zenodo.20255672"><img src="https://img.shields.io/badge/Dataset-Zenodo-ff9d00" alt="Dataset on Zenodo"></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
</p>


## 🛰️ Overview

DUST (Dual-Use Star Tracker) is a public, on-orbit, wide-field-of-view benchmark for resident space object (RSO) detection, multi-object tracking, and attitude estimation, built from near-infrared imagery acquired by the Fast Auroral Imager (FAI) aboard the CASSIOPE spacecraft.

<p align="center">
  <img src="static/images/teaser.png" alt="DUST Dataset Overview" width="70%">
</p>

The dataset comprises **1,378 near-infrared image frames** (256×256 px, 1 Hz cadence) collected across **22 observation sessions** between January and August 2023. It includes **4,237 manually verified RSO instances** spanning **160 distinct transits**, alongside **35,877 astrometrically calibrated star detections**, spacecraft ephemeris and attitude, and per-frame image-quality metrics.

Unlike synthetic or close-range pose-estimation datasets, DUST provides authentic on-orbit, star-tracker-class imagery with joint stellar and RSO annotations — supporting RSO detection in dense star fields, multi-object tracking under realistic orbital motion, and attitude estimation from star-tracker imagery.


## 📦 Dataset

The full dataset is publicly available on Zenodo under a CC-BY 4.0 license:

**[https://doi.org/10.5281/zenodo.20255672](https://doi.org/10.5281/zenodo.20255672)**

Data are organized by annotation set (`SET_1` = manual, `SET_2` = semi-automated) and by observation date, in open formats (PNG, CSV, TXT, FITS, HDF5):

DUST/
├── SET_1/                         # manual annotation sessions
│   └── YYYY_MM_DD/
│       ├── Background/            # per-frame background statistics
│       ├── Corr/                  # Astrometry.net star correspondence files
│       ├── H5/                    # per-frame metadata (ephemeris, attitude, timestamps)
│       ├── Images/                # calibrated NIR PNG frames
│       ├── RSO_Annotations/
│       │   ├── YYYY_MM_DD_MOT_gt.txt   # session-level MOT tracking file
│       │   └── YOLO/                   # per-frame YOLO label files
│       ├── Thresholded_Images/    # binary source masks
│       └── WCS/                   # per-frame astrometric (World Coordinate System) solutions
└── SET_2/                         # semi-automated annotation sessions
└── same structure as SET_1

## 🔧 Code

All custom code used for dataset generation, preprocessing, annotation conversion, background characterization, technical validation, and figure production is distributed alongside the dataset in the [Zenodo record](https://doi.org/10.5281/zenodo.20255672).

The **OrbitTrack** RSO detection and tracking pipeline used for the benchmark baselines in the paper is available separately at:

**[https://github.com/ausmlab/rso_tracking](https://github.com/ausmlab/rso_tracking)**

This repository (`DUST`) itself hosts only the [static project page](https://vithurshansuthakar.github.io/DUST/) — it does not contain the dataset-generation or analysis code.


## 📄 Citation

If you find this dataset useful, please consider citing:

```bibtex
@article{suthakar2026dust,
  title   = {An On-Orbit Star Tracker Benchmark for Resident Space Object Detection and Attitude Estimation},
  author  = {Suthakar, Vithurshan and Kunalakantha, Perushan and Lee, Regina S. K. and Sohn, Gunho},
  journal = {Scientific Data},
  year    = {2026},
  doi     = {10.1038/s41597-026-07736-9},
  url     = {https://doi.org/10.1038/s41597-026-07736-9}
}
```

And, if you use the dataset itself, please also cite the Zenodo record:

```bibtex
@dataset{suthakar2026dust_data,
  title     = {DUST: An On-Orbit Star-Tracker Benchmark for RSO Detection and Attitude Estimation},
  author    = {Suthakar, Vithurshan and Kunalakantha, Perushan and Lee, Regina S. K. and Sohn, Gunho},
  year      = {2026},
  publisher = {Zenodo},
  version   = {V2},
  doi       = {10.5281/zenodo.20255672},
  url       = {https://doi.org/10.5281/zenodo.20255672}
}
```


## 🌐 About This Repository

This repository contains only the source for the static project page (`index.html`, `static/`), deployed via GitHub Pages at [vithurshansuthakar.github.io/DUST](https://vithurshansuthakar.github.io/DUST/). It is adapted from the Nerfies academic project page template.