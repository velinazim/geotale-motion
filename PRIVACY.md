# Privacy Policy — GeoTale Motion upload tool

Effective date: 4 December 2026

This policy explains how the GeoTale Motion upload tool ("the app") handles information it receives through Google
APIs. The app is a private automation used only by the owner of the YouTube channel GeoTale Motion to upload and
publish that channel's own videos. It is not offered to the public and has no other users.

## What the app accesses

- Through the YouTube Data API, with the owner's explicit consent: permission to upload videos to the owner's own
  channel and to set their title, description, tags, thumbnail, playlist and visibility (private, scheduled or public).
- Basic information about the owner's own channel and its own videos (for example the video ID and upload status)
  that the API returns after an upload.

The app does not access viewers' data, comments, subscribers' identities, email, contacts, files or any other Google
account data.

## How the information is used

The information is used only to upload the channel's videos, apply their metadata and change their visibility when the
owner asks. Video IDs and links are kept in the project files so the owner can see what was uploaded.

## Storage and security

The OAuth credentials (client ID, client secret and refresh token) are stored only as encrypted GitHub Actions secrets
of this repository and are used only by its automated jobs. They are never published, logged or sent anywhere else.

## Sharing

No information obtained through Google APIs is sold, rented, shared with third parties, used for advertising, or used
to train any model. The app's use of information received from Google APIs adheres to the
[Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including
the Limited Use requirements.

## Retention and deletion

Credentials are kept only while the automation is in use and are deleted when it stops. The owner can revoke the app's
access at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Uploaded videos stay
on YouTube under YouTube's own terms until the owner deletes them.

## YouTube

The app uses YouTube API Services. Use of YouTube is governed by the
[YouTube Terms of Service](https://www.youtube.com/t/terms), and Google's handling of data is described in the
[Google Privacy Policy](https://policies.google.com/privacy).

## Changes and contact

If this policy changes, the new version will be posted here with a new effective date.
Questions: velinazim0776@gmail.com
