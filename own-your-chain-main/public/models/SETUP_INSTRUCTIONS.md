# Face-api.js Models Setup Instructions

## Step 1: Download the Models

Download the face-api.js models from one of these sources:

### Option A: Direct Download from GitHub
1. Go to: https://github.com/justadudewhohacks/face-api.js-models
2. Click the green "Code" button → "Download ZIP"
3. Extract the ZIP file

### Option B: Clone the Repository
```bash
git clone https://github.com/justadudewhohacks/face-api.js-models.git
```

## Step 2: Locate the Model Files

After downloading, you'll find the models in subdirectories:
- `weights/` folder contains all the model files

## Step 3: Copy Files to This Folder

You need to copy these specific files to `public/models/`:

### Required Files:
1. From `weights/tiny_face_detector/`:
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`

2. From `weights/face_landmark_68/`:
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`

3. From `weights/face_recognition_model/`:
   - `face_recognition_model-weights_manifest.json`
   - `face_recognition_model-shard1`
   - `face_recognition_model-shard2`

## Step 4: Add Files to This Directory

### Method 1: Using File Explorer (Windows)
1. Open File Explorer
2. Navigate to the downloaded models folder
3. Copy the files listed above
4. Navigate to: `your-project/public/models/`
5. Paste the files here

### Method 2: Using Command Line
```bash
# Navigate to your project directory first
cd "C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main"

# Copy files (adjust paths as needed)
# Example if you downloaded to Downloads:
copy "C:\Users\Saanvi\Downloads\face-api.js-models\weights\tiny_face_detector\*" "public\models\"
copy "C:\Users\Saanvi\Downloads\face-api.js-models\weights\face_landmark_68\*" "public\models\"
copy "C:\Users\Saanvi\Downloads\face-api.js-models\weights\face_recognition_model\*" "public\models\"
```

## Step 5: Verify the Files

After copying, your `public/models/` folder should contain:
- ✅ tiny_face_detector_model-weights_manifest.json
- ✅ tiny_face_detector_model-shard1
- ✅ face_landmark_68_model-weights_manifest.json
- ✅ face_landmark_68_model-shard1
- ✅ face_recognition_model-weights_manifest.json
- ✅ face_recognition_model-shard1
- ✅ face_recognition_model-shard2
- ✅ README.txt (this file)

## Quick Check Command

Run this to verify all files are present:
```bash
dir public\models
```

You should see all 7 model files listed above.

