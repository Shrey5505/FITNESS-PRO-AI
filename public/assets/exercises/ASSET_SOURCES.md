# Exercise demonstration image sources

The Training library includes 90 exercises across Chest, Back, Biceps, Triceps, Legs, Abs, Forearm, and Lats. Each exercise has two locally bundled, exercise-specific human demonstration photos, presented as a labeled starting/movement image sequence. These are still images, not GIFs, WebP animations, or video, and no looping behavior is implied.

## Dataset and license

The exercise descriptions and image sequences are from [Free Exercise DB by yuhonas](https://github.com/yuhonas/free-exercise-db), an open public-domain exercise dataset. The dataset is released under [The Unlicense](https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md). The source images are resized to a maximum width of 640 pixels and recompressed as JPEGs for mobile delivery. Source dataset and license details are also stored on every exercise record in [`public/data/exercise-library.json`](../../../public/data/exercise-library.json).

## Profile and animation coverage

These source images are shared for all profiles; the dataset does not provide verified matching male/female alternatives. The UI does not claim that a photo sequence is gender-specific.

## Known missing demonstrations

- Licensed exercise-specific MP4/animated WebP/GIF: none are included in this library. All 90 library entries use their two-step photo sequences instead.
- Gender-specific photos: no verified female/male paired photo assets were available in the selected dataset.

The photo files are loaded locally and lazily. The interface labels these as photo instructions and identifies the unavailable video demonstration. Do not convert a source photo into a looping animation or describe the sequence as video. Each exercise record links to the dataset source and its Unlicense terms.
