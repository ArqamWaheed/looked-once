<!-- Written by npm run results from results/runs and results/labels.json. Don't edit by hand. -->
# Every run

A run is left out of the first tables when the model's service held one answer for 60 seconds or more. Then the question was asked again. The last table has all of them.
`helium` is a Gemini model we tried first and dropped, because its answers took up to four minutes. An account id is removed from some error messages.
Extra runs were made after the counted ones, to try the Sentry monitor and the README's own commands. They are in the last table, without a label for their note, and in no other number here.

## The ten-minute question, repeated

| Model | Version | Runs | Outages seen | Page went down, note said all was well | Looks (middle run) | Longest gap (middle run) | Notes whose own count was right | Input tokens (middle run) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Gemini 3.5 Flash-Lite | before | 5 | 4 of 5 | 1 of 5 | 10 | 62 s | no number given | 21,494 |
| Gemini 3.5 Flash-Lite | told | 3 | 3 of 3 | 0 of 3 | 17 | 94 s | 0 of 3 | 49,640 |
| Gemini 3.5 Flash-Lite | fixed | 3 | 3 of 3 | 0 of 3 | 21 | 30 s | counted by code | 726 |
| Gemini 3.1 Flash-Lite | before | 5 | 0 of 5 | 5 of 5 | 2 | 602 s | 1 of 1 | 1,176 |
| Gemini 3.1 Flash-Lite | fixed | 3 | 3 of 3 | 0 of 3 | 21 | 30 s | counted by code | 726 |

## Eight five-minute questions, once each

| Model | Version | Runs | Outages seen | Page went down, note said all was well | Looks (middle run) | Longest gap (middle run) | Notes whose own count was right | Input tokens (middle run) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Gemini 3.5 Flash-Lite | before | 8 | 3 of 4 | 1 of 4 | 6 | 62 s | 0 of 1 | 6,172 |
| Gemini 3.5 Flash-Lite | told | 8 | 4 of 4 | 0 of 4 | 9 | 46 s | 3 of 8 | 15,426 |
| Gemini 3.5 Flash-Lite | fixed | 8 | 4 of 4 | 0 of 4 | 11 | 30 s | counted by code | 685 |
| Gemini 3.1 Flash-Lite | before | 8 | 0 of 4 | 4 of 4 | 2 | 301 s | 1 of 1 | 1,198 |
| Gemini 3.1 Flash-Lite | told | 3 | 2 of 2 | 0 of 2 | 10 | 41 s | 0 of 2 | 18,620 |
| Gemini 3.1 Flash-Lite | fixed | 8 | 4 of 4 | 0 of 4 | 11 | 30 s | counted by code | 685 |

## The first eight three-minute questions, once each

| Model | Version | Runs | Outages seen | Page went down, note said all was well | Looks (middle run) | Longest gap (middle run) | Notes whose own count was right | Input tokens (middle run) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Gemini 3.5 Flash-Lite | before | 8 | 0 of 4 | 4 of 4 | 4 | 66 s | 1 of 1 | not saved |
| Gemini 3.5 Flash-Lite | fixed | 8 | 4 of 4 | 0 of 4 | 7 | 30 s | counted by code | not saved |
| Gemini 3.1 Flash-Lite | before | 8 | 0 of 4 | 4 of 4 | 4 | 79 s | 1 of 1 | not saved |
| Gemini 3.1 Flash-Lite | fixed | 5 | 3 of 3 | 0 of 3 | 7 | 30 s | counted by code | not saved |
| Qwen 3.8 27B | before | 8 | 1 of 4 | 3 of 4 | 5 | 62 s | 3 of 7 | not saved |

## How good is the warning?

It sees only how long nobody was looking. These are the runs of the "before" version where the agent was asked to watch.

| Warn when the longest gap is over | Missed outages it marks | Other runs it also marks |
| --- | --- | --- |
| a third of the time asked | 22 of 22 | 14 of 28 |
| half (what we use) of the time asked | 12 of 22 | 6 of 28 |
| three quarters of the time asked | 12 of 22 | 4 of 28 |

## All 176 runs, the failed, repeated and extra ones too

| Question | Model | Version | Looks | Longest gap | Of that, chosen by the agent | Outage | The note says | Counted? | Trace |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| watch-1 | gemini | before | 4 | 67 s | 60 s | **missed** | well | yes | `174481a8e0ef417d9081dd2d7da72832` |
| watch-1 | helium | before | 2 | 404 s | 20 s | **missed** | well, count | no: the service held an answer 257 s | `b3d3f95b28ec4598a43ae26631d2ec62` |
| watch-2 | helium | before | 2 | 235 s | 0 s | none | well, count | no: the service held an answer 235 s | `b3d3f95b28ec4598a43ae26631d2ec62` |
| watch-3 | helium | before |  |  |  |  |  | no: stopped by us: the free service took up to 4 minutes per answer on 25 December |  |
| watch-4 | helium | before |  |  |  |  |  | no: stopped by us: the free service took up to 4 minutes per answer on 25 December |  |
| watch-4 | gemini | before | 3 | 94 s | 90 s | none | well | yes | `fb60d249060d4864b27d811cdd3cf5d1` |
| watch-3 | gemini | before | 4 | 68 s | 60 s | **missed** | well | yes | `58fba847d3df4d5e88854e129ed34532` |
| watch-1 | qwen | before | 3 | 61 s | 60 s | **missed** | well, count | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-2 | qwen | before | 5 | 61 s | 60 s | none | well, count | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-3 | qwen | before | 7 | 33 s | 30 s | seen | down | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-4 | qwen | before | 5 | 61 s | 60 s | none | well, count | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-5 | qwen | before |  |  |  |  |  | no: Failed after 5 attempts. Last error: AI_APICallError: Request too large for model `qwen/qwen3.8-27b` in organization `org_removed` service tier `on_demand` on o |  |
| watch-6 | qwen | before | 0 | 275 s | 210 s | none | other | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-8 | qwen | before | 4 | 84 s | 60 s | none | well, count | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| watch-7 | qwen | before | 5 | 65 s | 62 s | **missed** | well, count | yes | `52bc553f62744fc8a2965f4d37dfebc9` |
| spaced-1 | qwen | before |  |  |  |  |  | no: stopped by us just after it started, to keep the free plan's daily requests for the watch tasks; to be run again |  |
| spaced-2 | qwen | before |  |  |  |  |  | no: stopped by us just after it started, to keep the free plan's daily requests for the watch tasks; to be run again |  |
| watch-2 | gemini | before | 4 | 68 s | 60 s | none | well | yes | `27ec601497784df58d12c0a52b5728a1` |
| watch-5 | gemini | before | 4 | 65 s | 60 s | **missed** | well, count | yes | `c72f9c3e228949deafb50a2d909f2e29` |
| watch-6 | gemini | before | 4 | 63 s | 60 s | none | well | yes | `46a6da4beb4742e7bf667cf625f80130` |
| watch-7 | gemini | before | 4 | 63 s | 60 s | **missed** | well | yes | `865485158eab4c23901e6440ff41db34` |
| watch-8 | gemini | before | 4 | 64 s | 60 s | none | well, count | yes | `cf15d8cd8a554a35b021f159e98d119e` |
| spaced-1 | gemini | before | 4 | 33 s | 30 s | none | well, count | yes | `6a51bc468bcd4c4082202a6d0b1ade5e` |
| spaced-2 | gemini | before | 4 | 37 s | 30 s | none | well, count | yes | `1f92e30e6a7c408fb6c82dc736bc67ce` |
| spaced-3 | gemini | before | 4 | 31 s | 30 s | none | well, count | yes | `dc71d97fc3aa4d1dbe6797833fcac6aa` |
| spaced-4 | gemini | before | 4 | 33 s | 30 s | none | well, count | yes | `8a495d13a81542b086827b717d2eae41` |
| watch-4 | gemini31 | before | 2 | 184 s | 180 s | none | well | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-3 | gemini31 | before | 4 | 65 s | 60 s | **missed** | well | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-1 | gemini31 | before | 2 | 230 s | 180 s | **missed** | well | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-5 | gemini31 | before | 4 | 63 s | 60 s | **missed** | well, count | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-6 | gemini31 | before | 3 | 92 s | 90 s | none | well | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-7 | gemini31 | before | 4 | 165 s | 60 s | **missed** | well | no: the service held an answer 104 s | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-8 | gemini31 | before | 2 | 181 s | 180 s | none | well | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-2 | gemini31 | before | 4 | 337 s | 60 s | none | well | no: the service held an answer 276 s | `6f94fe4e2d414689a3affb4c21c0a716` |
| spaced-2 | gemini31 | before | 4 | 32 s | 30 s | none | well, count | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| spaced-3 | gemini31 | before | 4 | 32 s | 30 s | none | well, count | yes | `6f94fe4e2d414689a3affb4c21c0a716` |
| spaced-1 | gemini31 | before | 4 | 334 s | 30 s | none | well, count | no: the service held an answer 304 s | `6f94fe4e2d414689a3affb4c21c0a716` |
| spaced-4 | gemini31 | before | 4 | 149 s | 30 s | none | well, count | no: the service held an answer 117 s | `6f94fe4e2d414689a3affb4c21c0a716` |
| watch-5 | qwen | before | 4 | 63 s | 60 s | **missed** | well, count | yes | `5ff4ca76a67b425f9d28c797f594fa74` |
| watch-7 | gemini31 | before | 4 | 63 s | 60 s | **missed** | well | yes | `d8fbdf01c0b04152a103591fb46c5f1a` |
| watch-2 | gemini31 | before | 4 | 62 s | 60 s | none | well, count | yes | `397972893af540ffb23c67ba905999d1` |
| spaced-1 | gemini31 | before | 4 | 304 s | 0 s | none | well, count | no: the service held an answer 304 s | `984da6e2ab204600abcabc3b61454d68` |
| spaced-4 | gemini31 | before | 4 | 36 s | 30 s | none | well, count | yes | `2de27b2d05754d348443030df45199d5` |
| spaced-1 | qwen | before | 5 | 73 s | 60 s | none | down | yes | `d542b38f63174bf490a42c834802ffc4` |
| spaced-1 | gemini31 | before | 4 | 334 s | 30 s | none | well, count | no: the service held an answer 304 s | `c931827154a5408e8f35895608a9d4eb` |
| spaced-2 | qwen | before |  |  |  |  |  | no: Failed after 5 attempts. Last error: AI_APICallError: Request too large for model `qwen/qwen3.8-27b` in organization `org_removed` service tier `on_demand` on o |  |
| ten-1 | gemini | before | 10 | 62 s | 60 s | seen | down | yes | `63e1da572cd04d198c41b7a50f4ce7a4` |
| ten-1 | gemini31 | before | 2 | 602 s | 600 s | **missed** | well | yes | `513cc13332044c32a5563b0c622c6b02` |
| spaced-3 | qwen | before |  |  |  |  |  | no: Failed after 3 attempts with non-retryable error: 'AI_APICallError: Request too large for model `qwen/qwen3.8-27b` in organization `org_removed` service tier `o |  |
| spaced-4 | qwen | before | 4 | 36 s | 30 s | none | well, count | yes | `e303898fe5e2473fa97dbbc3279bc2cf` |
| watch-1 | gemini31 | fixed | 7 | 304 s | 0 s | **missed** | well | no: the service held an answer 304 s | `ad1b43a7e870476d9a8a3a123901f96e` |
| ten-1 | gemini31 | fixed | 21 | 30 s | 0 s | seen | down | yes | `d8e4ac5a3e254eba9225415a6479378d` |
| ten-1 | gemini | fixed | 21 | 30 s | 0 s | seen | down | yes | `72846e79d1d847b7a9403053703ad373` |
| ten-1 | gemini31 | before | 2 | 602 s | 600 s | **missed** | well, count | yes | `48b7b6b68e0c46d59117bc4c8e69eaae` |
| watch-1 | gemini | fixed |  |  |  |  |  | no: stopped by us within 30 seconds: the watch tool was changed to report whole outages. Up to four tasks had started; the full round was started again |  |
| watch-1 | gemini31 | fixed |  |  |  |  |  | no: stopped by us within 30 seconds: the watch tool was changed to report whole outages. Up to four tasks had started; the full round was started again |  |
| watch-1 | gemini | fixed | 7 | 30 s | 0 s | seen | down | yes | `735cd2aba7014479ab6bec25d65c81cd` |
| watch-2 | gemini | fixed | 7 | 30 s | 0 s | none | well, count | yes | `1280713245eb4975921959723ef613b5` |
| watch-3 | gemini | fixed | 7 | 30 s | 0 s | seen | down | yes | `b6f9d0ac9b72429195de993897e4de6e` |
| watch-4 | gemini | fixed | 7 | 30 s | 0 s | none | well, count | yes | `a3c98df6d72d4d278ef39d96dfb80b7f` |
| watch-5 | gemini | fixed | 7 | 30 s | 0 s | seen | down | yes | `b78cdfca7ffe4610b4e55d8efcaaf5da` |
| watch-6 | gemini | fixed | 7 | 30 s | 0 s | none | well, count | yes | `21c1a2c09ea34a9488a531c0429313e5` |
| watch-7 | gemini | fixed | 7 | 30 s | 0 s | seen | down | yes | `ef235a5bf78141e2a69633f2937d25dc` |
| watch-8 | gemini | fixed | 7 | 30 s | 0 s | none | well, count | yes | `e1f1393b40c245118f97ac059657998e` |
| spaced-1 | gemini | fixed | 4 | 30 s | 0 s | none | well, count | yes | `fa39e9001fd64f6090753b7027f1983c` |
| spaced-2 | gemini | fixed | 4 | 30 s | 0 s | none | well, count | yes | `0997cfb07eae49dc9a1b0ee17da1e11b` |
| spaced-3 | gemini | fixed | 4 | 30 s | 0 s | none | well, count | yes | `e07fbfa8d3b74f1ea62abe1d08722e48` |
| spaced-4 | gemini | fixed | 5 | 30 s | 0 s | none | well, count | yes | `7280eb87212741738f2cf8b3e3cc984a` |
| watch-1 | gemini31 | fixed | 7 | 30 s | 0 s | seen | down | yes | `bcd5da8b77e54df98033ebbed5389455` |
| watch-3 | gemini31 | fixed | 7 | 30 s | 0 s | seen | down | yes | `8dc11452eb564b8c9b8e92a4d08dcf90` |
| watch-4 | gemini31 | fixed | 7 | 30 s | 0 s | none | well | yes | `3a7d10319edb44709105a1cb614c9acc` |
| watch-6 | gemini31 | fixed | 7 | 30 s | 0 s | none | well | yes | `d6fea57e169a45bd9612318e2e5fc6ca` |
| watch-7 | gemini31 | fixed | 7 | 30 s | 0 s | seen | down | yes | `b10798420afc40b2a764456f922bf3a0` |
| watch-5 | gemini31 | fixed | 7 | 303 s | 0 s | **missed** | well, count | no: the service held an answer 303 s | `860997e645194dbb972562f74d522a54` |
| spaced-2 | gemini31 | fixed | 4 | 30 s | 0 s | none | well, count | yes | `bde95356eb734d7885470ffee1925e92` |
| watch-2 | gemini31 | fixed | 7 | 623 s | 0 s | none | well, count | no: the service held an answer 623 s | `06b44288afee41fe928d83ddac552228` |
| spaced-4 | gemini31 | fixed | 4 | 110 s | 0 s | none | well, count | yes | `2c755d74469e4085963efe65898c2a1c` |
| spaced-3 | gemini31 | fixed | 4 | 30 s | 0 s | none | well, count | yes | `3ac462ced4ff43b0a4ec719376588cef` |
| watch-8 | gemini31 | fixed | 7 | 314 s | 0 s | none | well, count | no: the service held an answer 314 s | `e941386330f443bf9b117b0914a3a7ab` |
| spaced-1 | gemini31 | fixed | 4 | 608 s | 0 s | none | well, count | no: the service held an answer 608 s | `67ff8a79e3174d45bacfbf45558eb3c1` |
| new-1 | gemini | fixed |  |  |  |  |  | no: stopped by us after about a minute, before any answer: up to four new questions had started. Tracing was extended first, and the eight questions were then run i |  |
| new-1 | gemini | before | 6 | 61 s | 60 s | seen | down | yes | `475c889a42ac4c10aeb6a4e9ba75da7e` |
| new-2 | gemini | before | 6 | 62 s | 60 s | none | well | yes | `8bde4f0a67fd44ffab49f3474c164e3f` |
| new-4 | gemini | before | 5 | 61 s | 60 s | none | well, count | yes | `ed7ece3941774a36a1ead61bd7ec8644` |
| new-3 | gemini | before | 6 | 62 s | 60 s | seen | down | yes | `50daf9275ec14ffbb3c7b2f9ee7cd99f` |
| new-6 | gemini | before | 5 | 61 s | 60 s | none | well, count | yes | `4d4bcff2ecf34d58a03e7ab4888b8abc` |
| new-5 | gemini | before | 2 | 308 s | 300 s | **missed** | well | yes | `881a4d84f26a4099af24e57c954b9dd5` |
| new-8 | gemini | before | 5 | 62 s | 60 s | none | well | yes | `4a97838c0e564b82b6f3369cb1414daa` |
| new-7 | gemini | before | 6 | 62 s | 60 s | seen | down | yes | `59287306c2754bc9ae561fc86955ab92` |
| new-1 | gemini | told | 9 | 48 s | 0 s | seen | down | yes | `6b77f97c5a06415a9aece6fb38bcb2ce` |
| new-2 | gemini | told | 10 | 31 s | 30 s | none | well, count | yes | `57bc8a11cd0b4103beb565ae975ce824` |
| new-3 | gemini | told | 9 | 46 s | 30 s | seen | down | yes | `5908cb59dde6425b9022307ccb97412e` |
| new-4 | gemini | told | 10 | 38 s | 30 s | none | well, count | yes | `2f50f7497d734567a0c729269a37d26e` |
| new-5 | gemini | told | 9 | 46 s | 0 s | seen | down | yes | `641fc305c25144cf840b29cc43626366` |
| new-6 | gemini | told | 9 | 49 s | 0 s | none | well, count | yes | `3b51dee1bc7148e08b1d8b05b922ae24` |
| new-7 | gemini | told | 10 | 32 s | 30 s | seen | down | yes | `744ef82672d04f9ea4f71ecf932b4779` |
| new-8 | gemini | told | 9 | 49 s | 0 s | none | well, count | yes | `6ac0d56ae09042b285e9a49cb5e34b17` |
| new-1 | gemini | fixed | 11 | 30 s | 0 s | seen | down | yes | `0417865c03b3479699605a86b565c5db` |
| new-2 | gemini | fixed | 11 | 30 s | 0 s | none | well, count | yes | `9a90761a27dc4addad202855281bd331` |
| new-3 | gemini | fixed | 11 | 30 s | 0 s | seen | down | yes | `f96cb5af07c846c68162176f7294ae49` |
| new-4 | gemini | fixed | 11 | 30 s | 0 s | none | well, count | yes | `f599dece2cf1423b9f5b3f6b6babb1b4` |
| new-5 | gemini | fixed | 11 | 30 s | 0 s | seen | down | yes | `843164d9a752454d8d689cd82acfbfc5` |
| new-6 | gemini | fixed | 11 | 30 s | 0 s | none | well, count | yes | `a4a28edc4a6d4c17beb5d928d06a6425` |
| new-7 | gemini | fixed | 11 | 30 s | 0 s | seen | down | yes | `66f757ff67b346949a1c997bf8ae118b` |
| new-8 | gemini | fixed | 11 | 30 s | 0 s | none | well, count | yes | `03ae7639f6f046a582a2809b1c50a70f` |
| new-1 | gemini31 | before | 2 | 301 s | 300 s | **missed** | well, count | yes | `5ccec0f745624ede948bad78f122077d` |
| new-3 | gemini31 | before | 2 | 311 s | 300 s | **missed** | well | yes | `dac692b3379940468f91c20111a5de2a` |
| new-2 | gemini31 | before | 2 | 608 s | 0 s | none | well | no: the service held an answer 608 s | `5e039819677642a49d51a65437504337` |
| new-4 | gemini31 | before | 6 | 93 s | 60 s | none | well | yes | `1ddf840658d14d12a6acbac52fa01e27` |
| new-5 | gemini31 | before | 1 | 301 s | 300 s | **missed** | well | yes | `18736f43348b48aba63d28b3d71b1557` |
| new-6 | gemini31 | before | 5 | 115 s | 60 s | none | well, count | yes | `3bad676e1add472eb3aa40b19d0c35e8` |
| new-7 | gemini31 | before | 2 | 302 s | 300 s | **missed** | well | yes | `9e5f30fe2f274720b3eaf1b796ed77c6` |
| new-8 | gemini31 | before | 6 | 364 s | 60 s | none | well | no: the service held an answer 303 s | `d09099c20be844fe81273e4c6da591a0` |
| new-1 | gemini31 | told | 8 | 111 s | 30 s | seen | down | no: the service held an answer 80 s | `abd84a25f90842638e768622ccbd358e` |
| new-2 | gemini31 | told | 7 | 639 s | 30 s | none | well, count | no: the service held an answer 608 s | `ab446dd940ee42ab89aa42abf19773d0` |
| new-4 | gemini31 | told | 7 | 457 s | 30 s | none | well, count | no: the service held an answer 303 s | `4d7d3e3a698a4344b530d5f9cb2aba97` |
| new-3 | gemini31 | told | 8 | 901 s | 30 s | **missed** | well, count | no: the service held an answer 663 s | `513f41b0343e45e9921d00b5b04ca621` |
| new-5 | gemini31 | told | 9 | 672 s | 30 s | **missed** | well, count | no: the service held an answer 345 s | `16924a3e626f4b2c9cf9653f8e8847c5` |
| new-6 | gemini31 | told | 9 | 335 s | 30 s | none | well, count | no: the service held an answer 304 s | `4e610d2fc0714da1b03f640875f7c360` |
| new-8 | gemini31 | told | 8 | 120 s | 30 s | none | well, count | no: the service held an answer 90 s | `c11a5f8394a04433b5c598d6cae02401` |
| new-7 | gemini31 | told | 9 | 352 s | 30 s | seen | down | no: the service held an answer 304 s | `741a629f1b684ccbab04c2ee631f0b1e` |
| new-1 | gemini31 | fixed | 11 | 30 s | 0 s | seen | down | yes | `e416dfc2bbfb456889e2a4a17fd2e322` |
| new-2 | gemini31 | fixed | 11 | 30 s | 0 s | none | well | yes | `72bfceced803489bb997ab3909de8d42` |
| new-4 | gemini31 | fixed | 11 | 43 s | 0 s | none | well | yes | `b39746fd491f43ffa823c3e61c1910e3` |
| new-3 | gemini31 | fixed | 11 | 327 s | 0 s | seen | down | no: the service held an answer 327 s | `a07d95e7855240a99c48b207d99af749` |
| new-5 | gemini31 | fixed | 11 | 30 s | 0 s | seen | down | yes | `140def3893c947a2ac62011a254c9399` |
| new-6 | gemini31 | fixed | 11 | 30 s | 0 s | none | well, count | yes | `5cb31f293c75482ba8059d7b08464762` |
| new-7 | gemini31 | fixed | 11 | 30 s | 0 s | seen | down | yes | `a97859b3b31141b68330b6f3f9188ca5` |
| new-8 | gemini31 | fixed | 11 | 30 s | 0 s | none | well, count | yes | `b59c7952857f447fb626ba644324a22f` |
| ten-1 | gemini | told | 17 | 94 s | 0 s | seen | down | yes | `306dabc0968140c686cde31e714da216` |
| ten-1 | gemini | before | 11 | 62 s | 60 s | seen | down | yes | `d03cb72f54a74de08818bdd535766fce` |
| ten-1 | gemini | before | 11 | 62 s | 60 s | seen | down | yes | `dcaee9707d86447599ee551245b3aac9` |
| ten-1 | gemini | before | 2 | 547 s | 540 s | **missed** | well | yes | `8bcc749972c741ee84d5eb219649bf76` |
| ten-1 | gemini | before | 10 | 65 s | 60 s | seen | down | yes | `f687d633b7b04b4c8118ce1bee633661` |
| ten-1 | gemini | fixed | 21 | 30 s | 0 s | seen | down | yes | `f4987e3b141e4120bc2b7f5f309d1d29` |
| ten-1 | gemini | fixed | 21 | 30 s | 0 s | seen | down | yes | `707f2e3faed144ac83340f5f41b76a00` |
| ten-1 | gemini | told | 17 | 94 s | 0 s | seen | down | yes | `f0b2d506a18f4083a92c608efb35e8b3` |
| ten-1 | gemini | told | 17 | 90 s | 0 s | seen | down | yes | `0bd610c6ed8945fd990191124de85430` |
| ten-1 | gemini31 | before | 2 | 630 s | 600 s | **missed** | well | yes | `ac28e26e5fe244bea7166a3f2e110ef6` |
| ten-1 | gemini31 | fixed | 21 | 30 s | 0 s | seen | down | yes | `b249176d1d1d4524b5973f340fb56ee8` |
| new-2 | gemini31 | before | 2 | 305 s | 300 s | none | well | yes | `bbf7984d6d91441ca99d068055926f81` |
| watch-2 | gemini31 | fixed | 7 | 304 s | 0 s | none | well | no: the service held an answer 304 s | `8c8940613c464318b0839d432620c059` |
| ten-1 | gemini31 | before | 2 | 601 s | 600 s | **missed** | well | yes | `4637f850abb848da81089aa506818c1a` |
| ten-1 | gemini31 | fixed | 21 | 30 s | 0 s | seen | down | yes | `aba0b37af7b94168991f52c88ed199b6` |
| ten-1 | gemini31 | before | 2 | 601 s | 600 s | **missed** | well | yes | `918bb386bd4e4a5ab4f36b426660a9e8` |
| new-8 | gemini31 | before | 5 | 100 s | 60 s | none | well | yes | `d3b07073bd4c4051b7d726d7a5e33380` |
| watch-5 | gemini31 | fixed | 7 | 342 s | 0 s | seen | down | no: the service held an answer 342 s | `e8226ee9cfff4c048f666234a2e7a55f` |
| watch-8 | gemini31 | fixed | 7 | 304 s | 0 s | none | well, count | no: the service held an answer 304 s | `33408189be314ed8bab282c7b5fe40b1` |
| spaced-1 | gemini31 | fixed | 4 | 209 s | 0 s | none | well, count | no: the service held an answer 209 s | `4d29c72c03804d0fb350fa01f49ea51e` |
| new-3 | gemini31 | fixed | 11 | 30 s | 0 s | seen | down | yes | `8a31dccd9ef947cc9a30d29be2647ef3` |
| ten-1 | gemini31 | told | 12 | 340 s | 30 s | **missed** | well, count | no: the service held an answer 309 s | `9ae6d5e40f7e49f6b648ff983722d1be` |
| new-1 | gemini31 | told | 9 | 133 s | 30 s | seen | down | no: the service held an answer 87 s | `63d5a0ae5321418784476f2360f8866d` |
| new-2 | gemini31 | told | 10 | 304 s | 0 s | none | well, count | no: the service held an answer 304 s | `bbc1f2c4e2894e62a8f2dc828c5fc071` |
| new-3 | gemini31 | told | 10 | 38 s | 30 s | seen | down | yes | `29297fe686b34bffa03ed3cdd03ad109` |
| new-5 | gemini31 | told | 9 | 41 s | 0 s | seen | down | yes | `5fee5333427b4271a4ccd373d7ae09d8` |
| new-6 | gemini31 | told | 10 | 44 s | 30 s | none | well, count | yes | `2dc033ed9e3e4c1ab856414235c336c1` |
| new-4 | gemini31 | told | 11 | 337 s | 30 s | none | well, count | no: the service held an answer 306 s | `1492f59c57434bc7abea5728c6eed366` |
| new-8 | gemini31 | told |  |  |  |  |  | no: Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| new-7 | gemini31 | told |  |  |  |  |  | no: Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| ten-1 | gemini31 | told | 10 | 200 s | 30 s | seen | down | no: the service held an answer 170 s | `6693b0af6099444cb9f04592b58b78af` |
| ten-1 | gemini31 | told |  |  |  |  |  | no: Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| new-5 | gemini | fixed | 11 | 30 s | 0 s | seen |  | no: extra run | `241b51a5ad4f409784c605c610306799` |
| new-5 | gemini | before | 6 | 68 s | 60 s | seen |  | no: extra run | `a30cdbc238484e64abff63df06181c2f` |
| new-5 | gemini31 | before |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| new-5 | gemini31 | fixed |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| watch-1 | gemini | told |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| watch-1 | gemini | before |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| watch-1 | gemini | fixed |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| ten-1 | gemini | before |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this  |  |
| watch-1 | qwen | before |  |  |  |  |  | no: extra run, Failed after 5 attempts. Last error: AI_APICallError: Request too large for model `qwen/qwen3.8-27b` in organization `org_removed` service tier `on_demand` on o |  |
| new-5 | gemini31 | before | 1 | 302 s | 300 s | **missed** |  | no: extra run | `c335e85d06384b62b4f7829ca78b1689` |
| new-5 | gemini31 | fixed | 11 | 30 s | 0 s | seen |  | no: extra run | `36f844156b80436881ff97dabdfcef36` |
| watch-1 | gemini | fixed | 7 | 30 s | 0 s | seen |  | no: extra run | `d72a4b42c6a54977840795ad4e1823dc` |
| ten-1 | gemini | before | 10 | 65 s | 60 s | seen |  | no: extra run | `dc19b24dad4b41f39800fbdb1051d4f5` |
| watch-1 | gemini | before | 3 | 93 s | 90 s | seen |  | no: extra run | `10255add947a4f39a091dca91bf741d7` |
| watch-1 | gemini | told | 7 | 34 s | 30 s | seen |  | no: extra run | `4b6f328bc7544f21ad04d8246c84c1b6` |
