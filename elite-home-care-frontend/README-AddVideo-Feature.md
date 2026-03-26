# Add Video Feature Implementation

## Overview

Successfully implemented an "Add Video" button and modal for the Elite University course details page that allows users to create new videos for courses.

## Files Created/Modified

### 1. New Component: AddVideoModal.tsx

**Location:** `/src/components/common/AddVideoModal.tsx`

**Features:**

- Modal form with validation using Formik and Yup
- File upload with drag & drop functionality
- Video file validation (type and size limits)
- Form fields: title, description, duration (optional), video file
- Upload progress indicators
- Error handling and success messages
- Follows existing project patterns and styling

**API Integration:**

- Uses the existing `post` method from `apiUtils.ts`
- Uploads video files via `/core/upload-file` endpoint
- Creates video records via `/agency/course-video` endpoint
- Payload matches the required structure:

```json
{
  "course_id": "b5cbbdf0-a087-4692-9ab9-b26154bc75ff",
  "title": "Education training1",
  "description": "training videos",
  "video_url": "https://weaverswebtestbucket.s3.amazonaws.com/videos/403a068e-8442-4ae8-a625-d6b95a69aaba/20250708_060845.mp4",
  "duration": "10:30" // optional
}
```

### 2. Updated: Details.tsx

**Location:** `/src/pages/agency/elitUniversity/details/Details.tsx`

**Changes:**

- Added "Add Video" button to the Course Content header
- Integrated AddVideoModal component
- Added modal state management
- Enhanced styling for button placement
- Connected SWR mutate function for data refresh

### 3. Updated: API Configuration

**Location:** `/src/config/api.ts`

**Changes:**

- Added COURSES endpoints section for better organization
- Added `ADD_VIDEO: "/agency/course-video"` endpoint constant

## Technical Details

### Form Validation

- Title: Required field
- Description: Required field
- Video URL: Required field (populated after file upload)
- Duration: Optional field for manual entry

### File Upload

- Accepts video files (MP4, AVI, MOV, etc.)
- Maximum file size: 100MB
- Drag & drop interface
- Preview of selected file
- Upload progress feedback

### UI/UX Features

- Responsive modal design
- Consistent with existing project styling
- Loading states for upload and form submission
- Success/error toast notifications
- Clean form reset on modal close

### Error Handling

- File type validation
- File size validation
- Network error handling
- Form validation errors
- User-friendly error messages

## Usage

1. Navigate to any course details page
2. Click the "Add Video" button in the Course Content section
3. Fill in the video title and description
4. Upload a video file (drag & drop or click to select)
5. Optionally enter video duration
6. Click "Add Video" to submit

The new video will be added to the course and the list will automatically refresh to show the new content.

## Integration Notes

- Uses existing `post` utility function instead of fetch API
- Follows existing modal patterns from the codebase
- Integrates with SWR for automatic data refresh
- Maintains consistent styling with other modals
- Uses existing ImagePath constants for icons
