# Lectures folder

Put the lecture PowerPoint files (`.pptx`) for each companion in this folder.

## Why the files here are not uploaded to GitHub

Everything in this folder except this README is listed in the repository's
`.gitignore` file. That file tells Git (the tool that tracks changes and sends
them to GitHub) to pretend these files don't exist. So:

- Your lecture files stay only on your own computer.
- They will never be included in a commit or pushed to GitHub by accident.
- This README is the one exception, so the folder itself still shows up for
  anyone who copies the repository.

## Suggested layout

One subfolder per companion, named the same way as the companion's page:

```
lectures/
  aminoacids/
    Biochemistry - Proteins and Amino Acids.pptx
  hemoglobin/
    Biochemistry - Hemoglobin.pptx
```

Keep the original `.pptx` files. If Claude makes a plain-text (Markdown) copy
of a lecture to work from more quickly, it can go in the same subfolder; it is
ignored by Git too.
