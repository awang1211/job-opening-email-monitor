# Publish the project on GitHub

1. Extract `job-opening-email-monitor-github.zip`.
2. Create a repository named `job-opening-email-monitor` on GitHub. Choose **Public** if you want everyone to browse the source. Leave automatic README/license creation off because this project already contains them.
3. On the new repository page choose **uploading an existing file**, then upload the contents of the extracted folder. Preserve subdirectories, including `.github/workflows/`, and commit the files. Do not upload just the ZIP: GitHub needs the extracted source files to display code and README.
4. Alternatively, use Git locally from the extracted project directory:

```sh
git init -b main
git add .
git commit -m "Prepare Job Opening Email Monitor source"
git remote add origin https://github.com/YOUR_USERNAME/job-opening-email-monitor.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. The repository has not been created or uploaded by this preparation step.

Suggested description: `Chrome extension to monitor selected career pages, send Gmail change alerts, and research job opportunities.`

Suggested topics: `chrome-extension`, `job-search`, `javascript`, `manifest-v3`, `google-apps-script`.

The default GitHub branch page renders README.md and links to the Chinese guide. Decide on an open-source license before encouraging reuse; the current LICENSE reserves rights. A public repository allows source viewing without automatically making the project open source.

For a downloadable plugin, create a GitHub Release tagged `v1.3.7` and attach the extension-only `job-monitor-v1.3.7.zip`. Its source version stays 1.3.7; repository documentation and the separate Gmail script are preparation additions.
