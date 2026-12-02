# Paid course setup

Configure the following server-side environment variables on the Vercel project. Use Razorpay Test Mode keys for a preview deployment and Live Mode keys only for production.

- RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from the same Razorpay account and mode. Enable automatic capture.
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET for the environment holding the authenticated videos.
- COURSE_VIDEOS_JSON maps a course slug to its authenticated MP4 public ID, without the extension. Include only courses ready for sale. Example:

    {"practical-ai":"courses/practical-ai","ai-basics-zero-to-hero":"courses/basics","prompt-engineering":"courses/prompts","filmmaking-with-ai":"courses/film"}

Upload the original video with resource type video and delivery type authenticated. Remove any independently accessible public copies before selling the course. Redeploy after changing environment variables.

Open a course in Preview and complete checkout using a signed-in test learner and Razorpay Test Mode. Confirm the video plays, refresh the page, then sign in with a different learner to verify that account still sees the purchase button. Test keys and live keys use separate orders.

Each course currently supports one protected MP4. The server checks Firebase identity, the corresponding Razorpay order and captured, unrefunded payment before issuing a ten-minute Cloudinary link. Reopening the course restores access from the payment provider, including if the learner closed checkout before its success callback. The existing public readings and YouTube link remain available to guests.
