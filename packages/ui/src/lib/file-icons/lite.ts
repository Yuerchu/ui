/*
 * 精简版（Web）：常见的前端、后端、办公、媒体文件和文件夹，图标随页面一起打包。在 file-icons.config.ts 里增减。
 *
 * 自动生成，不要手改：pnpm file-icons（packages/docgen/src/file-icons.ts）。
 * 图标来自 material-icon-theme@5.41.0（https://github.com/material-extensions/vscode-material-icon-theme），许可证如下：
 *
 * The MIT License (MIT)
 * Copyright (c) 2025 Material Extensions
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * 部分图标是第三方的商标（Docker、Python、Next.js 等），只用来表示文件类型。
 */
import type { FileIconSet } from "./resolve";

const liteMap = {"file":"file","folder":"folder","extensions":{"001":"zip","3fr":"image","7z":"zip","8svx":"audio","YAML-tmLanguage":"yaml","aa":"audio","aac":"audio","aax":"audio","ac3":"audio","accdb":"database","accde":"database","adp":"database","afphoto":"image","ai":"adobe-illustrator","aif":"audio","aiff":"audio","ait":"adobe-illustrator","alac":"audio","ami":"image","amr":"audio","ape":"audio","apfs":"zip","apk":"android","apx":"image","ari":"image","arj":"zip","arw":"image","asc":"key","ascx":"xml","ase":"image","aseprite":"image","asp":"html","aspx":"html","astro":"astro","atom":"xml","avi":"video","avif":"image","awk":"console","axaml":"xml","axml":"xml","bak":"database","bash":"console","bash_aliases":"console","bash_login":"console","bash_logout":"console","bash_profile":"console","bashrc":"console","bat":"console","bay":"image","bdb":"database","bmap":"font","bmp":"image","bpg":"image","bpmn":"xml","br":"zip","braw":"image","brk":"image","brotli":"zip","bz2":"zip","bzip2":"zip","c":"c","c++":"cpp","c++m":"cpp","cab":"zip","caf":"audio","cap":"image","cc":"cpp","ccm":"cpp","cda":"audio","cdr":"audio","cer":"certificate","cert":"certificate","cff":"yaml","cfg":"settings","cjs":"javascript","cjs.map":"javascript-map","clip":"image","cmd":"console","cnf":"settings","compose.yaml":"docker","compose.yml":"docker","conf":"settings","config":"settings","containerfile":"docker","containerignore":"docker","copilotmd":"markdown","cp":"cpp","cpio":"zip","cpp":"cpp","cppm":"cpp","cpt":"image","cpy":"python","cr2":"image","cr3":"image","crt":"certificate","crw":"image","cs":"csharp","csh":"console","csharp":"csharp","cshrc":"console","csl":"xml","csproj.user":"xml","css":"css","css.map":"css-map","csv":"table","csx":"csharp","ctp":"php","cts":"typescript","cts.snap":"test-ts","cur":"image","cxx":"cpp","cxxm":"cpp","cy.jsx":"test-jsx","cy.ts":"test-ts","cy.tsx":"test-jsx","d.cts":"typescript-def","d.ets":"typescript-def","d.mts":"typescript-def","d.ts":"typescript-def","dart":"dart","data":"image","db":"database","db3":"database","dbf":"database","dblite":"database","dblite3":"database","dcr":"image","dcs":"image","dds":"image","deb":"zip","debugsymbols":"database","dex":"android","diff":"diff","directory":"settings","dita":"xml","ditamap":"xml","dlc":"settings","dmg":"disc","dmn":"xml","dng":"image","doc":"word","docker-compose.yaml":"docker","docker-compose.yml":"docker","dockerfile":"docker","dockerignore":"docker","docx":"word","drf":"image","dsql":"database","dss":"audio","dtd":"xml","dtml":"xml","e2e-spec.cts":"test-ts","e2e-spec.mts":"test-ts","e2e-spec.ts":"test-ts","ebuild":"console","ec3":"audio","eclass":"console","efs":"audio","egg":"python-misc","eip":"image","enc":"audio","ent":"xml","env":"tune","eot":"font","eps":"image","epub":"epub","erb":"ruby","erf":"image","es6":"javascript","esd":"zip","esx":"javascript","exe":"exe","exp":"console","exr":"image","eyaml":"yaml","eyml":"yaml","far":"zip","fat":"zip","fdb":"database","feather":"database","fff":"image","fig":"figma","fish":"console","flac":"audio","flp":"audio","flv":"video","fnt":"font","font":"font","fonts":"font","fpx":"image","frm":"database","fxml":"xml","gbr":"image","gdb":"database","gemspec":"ruby","geojson":"json","gif":"image","gifv":"video","go":"go","gpg":"key","gpr":"image","gql":"graphql","graphql":"graphql","gsm":"audio","gyp":"python","gypi":"python","gz":"zip","gzip":"zip","h":"h","h++":"hpp","h.in":"cpp","har":"json","hdd":"disc","heic":"image","heif":"image","hfs":"zip","hh":"hpp","hp":"hpp","hpp":"hpp","hpp.in":"cpp","htm":"html","html":"html","html_vm":"html","hxx":"hpp","i":"c","ibd":"database","icns":"image","ico":"image","ii":"cpp","iiq":"image","img":"image","iml":"xml","ini":"settings","inl":"hpp","ipp":"cpp","ipy":"python","ipynb":"jupyter","isml":"xml","iso":"disc","it":"audio","ixx":"cpp","jav":"java","java":"java","jb2":"image","jbig2":"image","jfif":"image","jmx":"xml","jng":"image","jpeg":"image","jpg":"image","jrxml":"xml","js":"javascript","js.map":"javascript-map","jsconfig.json":"jsconfig","jshtm":"html","json":"json","json5":"json","jsonc":"json","jsonl":"json","jsonld":"json","jsp":"java","jsx":"react","jsx.snap":"test-jsx","jxl":"image","jxr":"image","k25":"image","kdbx":"database","kdc":"image","key":"key","kra":"image","ksh":"console","kt":"kotlin","kts":"kotlin","ktx":"image","ktx2":"image","launch":"xml","ldf":"database","less":"less","lha":"zip","litcoffee":"markdown","liz":"zip","lock":"lock","log":"log","lua":"lua","lz":"zip","lz4":"zip","lz5":"zip","lzh":"zip","lzma":"zip","lzma2":"zip","m2v":"video","m3u":"audio","m3u8":"audio","m4a":"audio","m4b":"audio","m4p":"audio","m4r":"audio","m4v":"video","mak":"settings","manifest":"xml","markdn":"markdown","markdown":"markdown","md":"markdown","mdb":"database","mdc":"image","mde":"database","mdf":"database","mdown":"markdown","mdp":"image","mdtext":"markdown","mdtxt":"markdown","mdwn":"markdown","mdx":"mdx","mef":"image","menu":"xml","mi":"c","mid":"audio","mii":"cpp","mjs":"javascript","mjs.map":"javascript-map","mk":"makefile","mka":"audio","mkd":"markdown","mkdn":"markdown","mkv":"video","mmf":"audio","mod":"audio","mos":"image","mov":"video","mp2":"video","mp3":"audio","mp4":"video","mpc":"audio","mpe":"video","mpeg":"video","mpg":"video","mpv":"video","mrf":"font","mrw":"image","mscz":"audio","msi":"exe","mtm":"audio","mts":"typescript","mts.snap":"test-ts","mui":"audio","musx":"audio","mxl":"audio","myd":"database","myi":"database","ndf":"database","ndjson":"json","nef":"image","npmrc":"settings","nrw":"image","nsa":"audio","ntf":"font","ntfs":"zip","nu":"console","obm":"image","odb":"database","odp":"powerpoint","ods":"table","odt":"word","odttf":"font","ogg":"video","ogv":"video","opml":"xml","option":"settings","opus":"audio","ora":"image","orc":"database","orf":"image","otf":"font","owl":"xml","pac":"javascript","parquet":"database","passwd":"key","patch":"git","pbm":"image","pcss":"postcss","pdb":"database","pdf":"pdf","pdn":"image","pef":"image","pem":"key","pgf":"image","pgm":"image","pgsql":"database","php":"php","php4":"php","php5":"php","phtml":"php","pic":"image","pkb":"database","pkf":"audio","pks":"database","plist":"xml","plpgsql":"database","png":"image","pnm":"image","podspec":"ruby","postgres":"database","potm":"powerpoint","potx":"powerpoint","ppa":"powerpoint","ppam":"powerpoint","ppm":"image","pps":"powerpoint","ppsm":"powerpoint","ppsx":"powerpoint","ppt":"powerpoint","pptm":"powerpoint","pptx":"powerpoint","prefs":"settings","prisma":"prisma","profile":"console","proj":"xml","project":"xml","prop":"settings","properties":"settings","props":"settings","proto":"proto","ps1":"powershell","ps1xml":"powershell","psb":"adobe-photoshop","psc1":"powershell","psd":"adobe-photoshop","psd1":"powershell","psdt":"adobe-photoshop","psm1":"powershell","psql":"database","psrc":"powershell","pssc":"powershell","psv":"table","ptx":"image","pub":"key","publishsettings":"xml","pubxml":"xml","pubxml.user":"xml","pxn":"image","py":"python","pyc":"python-misc","pyi":"python","pyt":"python","pyw":"python","qcow":"disc","qcow2":"disc","qcp":"audio","qed":"disc","qt":"video","r":"r","r3d":"image","ra":"audio","raf":"image","rake":"ruby","rar":"zip","raw":"image","rb":"ruby","rbi":"ruby","rbs":"ruby","rbx":"ruby","rdf":"xml","reb":"image","rej":"diff","repo":"settings","resx":"xml","rf64":"audio","rhistory":"r","rhtml":"html","rip":"audio","rjs":"ruby","rm":"video","rmd":"r","rmvb":"video","rng":"xml","ron":"rust","ronn":"markdown","rpm":"zip","rprofile":"r","rpy":"python","rs":"rust","rss":"xml","rst":"markdown","rt":"r","rtf":"word","ru":"ruby","rw2":"image","rwl":"image","rwz":"image","sai":"image","sass":"sass","scss":"sass","sdf":"database","sdt":"audio","secret":"key","sesx":"audio","settings":"settings","sf2":"audio","sh":"console","sha256":"key","sha256sum":"key","sha256sums":"key","shasum":"key","shproj":"xml","shtml":"html","sketch":"sketch","sln.dotsettings":"settings","sln.dotsettings.user":"settings","smali":"android","spec-d.ts":"test-ts","spec-d.tsx":"test-jsx","spec.cts":"test-ts","spec.jsx":"test-jsx","spec.mts":"test-ts","spec.ts":"test-ts","spec.tsx":"test-jsx","sql":"database","sqlite":"database","sqlite3":"database","sqlnb":"database","squashfs":"zip","sr2":"image","srf":"image","srw":"image","sss":"postcss","stap":"audio","stories.js":"storybook","stories.jsx":"storybook","stories.mdx":"storybook","stories.svelte":"storybook","stories.ts":"storybook","stories.tsx":"storybook","stories.vue":"storybook","story.js":"storybook","story.jsx":"storybook","story.mdx":"storybook","story.ts":"storybook","story.tsx":"storybook","storyboard":"xml","sui":"font","suit":"font","svelte":"svelte","svg":"svg","swift":"swift","swiftdeps":"swift","swiftdoc":"swift","swiftmodule":"swift","swiftsourceinfo":"swift","swm":"zip","tar":"zip","targets":"xml","taz":"zip","tbz":"zip","tbz2":"zip","tcc":"hpp","tcsh":"console","tcshrc":"console","terraformignore":"terraform","test-d.ts":"test-ts","test-d.tsx":"test-jsx","test.cts":"test-ts","test.jsx":"test-jsx","test.mts":"test-ts","test.ts":"test-ts","test.tsx":"test-jsx","tf":"terraform","tf.json":"terraform","tfbackend":"terraform","tfstate":"terraform","tfvars":"terraform","tg":"audio","tga":"image","tgz":"zip","tif":"image","tiff":"image","tld":"xml","tlz":"zip","tmLanguage":"xml","tmx":"xml","toml":"toml","tool-versions":"settings","tosd":"toml","tpp":"cpp","tpz":"zip","ts":"typescript","ts.map":"json","ts.snap":"test-ts","tsbuildinfo":"json","tsconfig.json":"tsconfig","tsv":"table","tsx":"react_ts","tsx.snap":"test-jsx","ttc":"font","ttf":"font","txt":"document","txx":"cpp","txz":"zip","tz":"zip","tzst":"zip","tzstd":"zip","vbproj":"xml","vbproj.user":"xml","vmdk":"disc","vob":"video","voc":"audio","volt":"html","vqf":"audio","vue":"vue","wasm":"webassembly","wat":"webassembly","wav":"audio","weba":"audio","webm":"video","webmanifest":"json","webp":"image","wfp":"audio","whl":"python-misc","wim":"zip","winget":"yaml","wma":"audio","wmv":"video","woff":"font","woff2":"font","workbook":"markdown","wpl":"audio","wproj":"audio","wsdl":"xml","wv":"audio","wxi":"xml","wxl":"xml","wxs":"xml","x3f":"image","xar":"zip","xbl":"xml","xcf":"image","xcplayground":"swift","xht":"html","xhtml":"html","xib":"xml","xliff":"xml","xls":"table","xlsm":"table","xlsx":"table","xml":"xml","xml.dist":"xml","xml.dist.sample":"xml","xmp":"xml","xoml":"xml","xpdl":"xml","xprofile":"console","xquery":"xml","xsd":"xml","xsession":"console","xsessionrc":"console","xsh":"console","xsl":"xml","xslt":"xml","xul":"xml","xz":"zip","yaml":"yaml","yaml-tmpreferences":"yaml","yaml-tmtheme":"yaml","yaml.dist":"yaml","yash_profile":"console","yashrc":"console","yml":"yaml","yml.dist":"yaml","yuv":"video","z":"zip","zip":"zip","zlogin":"console","zlogout":"console","zprofile":"console","zsh":"console","zsh-theme":"console","zshenv":"console","zshrc":"console","zst":"zip","zstd":"zip"},"fileNames":{".Rhistory":"r",".biome.json":"biome",".biome.jsonc":"biome",".buildignore":"settings",".bun-version":"bun",".clang-format":"settings",".clang-format-ignore":"settings",".clang-tidy":"settings",".conf":"settings",".config/eslintrc":"eslint",".config/eslintrc.cjs":"eslint",".config/eslintrc.cts":"eslint",".config/eslintrc.js":"eslint",".config/eslintrc.json":"eslint",".config/eslintrc.json5":"eslint",".config/eslintrc.jsonc":"eslint",".config/eslintrc.mjs":"eslint",".config/eslintrc.mts":"eslint",".config/eslintrc.toml":"eslint",".config/eslintrc.ts":"eslint",".config/eslintrc.yaml":"eslint",".config/eslintrc.yml":"eslint",".config/graphqlrc":"graphql",".config/graphqlrc.cjs":"graphql",".config/graphqlrc.cts":"graphql",".config/graphqlrc.js":"graphql",".config/graphqlrc.json":"graphql",".config/graphqlrc.json5":"graphql",".config/graphqlrc.jsonc":"graphql",".config/graphqlrc.mjs":"graphql",".config/graphqlrc.mts":"graphql",".config/graphqlrc.toml":"graphql",".config/graphqlrc.ts":"graphql",".config/graphqlrc.yaml":"graphql",".config/graphqlrc.yml":"graphql",".config/postcssrc":"postcss",".config/postcssrc.cjs":"postcss",".config/postcssrc.cts":"postcss",".config/postcssrc.js":"postcss",".config/postcssrc.json":"postcss",".config/postcssrc.json5":"postcss",".config/postcssrc.jsonc":"postcss",".config/postcssrc.mjs":"postcss",".config/postcssrc.mts":"postcss",".config/postcssrc.toml":"postcss",".config/postcssrc.ts":"postcss",".config/postcssrc.yaml":"postcss",".config/postcssrc.yml":"postcss",".config/prettierrc":"prettier",".config/prettierrc.cjs":"prettier",".config/prettierrc.cts":"prettier",".config/prettierrc.js":"prettier",".config/prettierrc.json":"prettier",".config/prettierrc.json5":"prettier",".config/prettierrc.jsonc":"prettier",".config/prettierrc.mjs":"prettier",".config/prettierrc.mts":"prettier",".config/prettierrc.toml":"prettier",".config/prettierrc.ts":"prettier",".config/prettierrc.yaml":"prettier",".config/prettierrc.yml":"prettier",".coverage":"python-misc",".coveragerc":"python-misc",".dev.vars":"tune",".ecrc":"editorconfig",".editorconfig":"editorconfig",".editorconfig-checker.json":"editorconfig",".env.alpha":"tune",".env.defaults":"tune",".env.dev":"tune",".env.dev.local":"tune",".env.development":"tune",".env.development.local":"tune",".env.dist":"tune",".env.e2e":"tune",".env.example":"tune",".env.local":"tune",".env.preprod":"tune",".env.preview":"tune",".env.prod":"tune",".env.prod.example":"tune",".env.prod.local":"tune",".env.production":"tune",".env.production.example":"tune",".env.production.local":"tune",".env.qa":"tune",".env.qa.local":"tune",".env.sample":"tune",".env.schema":"tune",".env.stage":"tune",".env.staging":"tune",".env.staging.local":"tune",".env.stg":"tune",".env.stg.local":"tune",".env.template":"tune",".env.test":"tune",".env.test.example":"tune",".env.test.local":"tune",".env.testing":"tune",".env.uat":"tune",".envrc":"console",".esformatter":"json",".eslintcache":"eslint",".eslintignore":"eslint",".eslintrc":"eslint",".eslintrc-jsdoc.js":"eslint",".eslintrc-md.js":"eslint",".eslintrc.base.json":"eslint",".eslintrc.cjs":"eslint",".eslintrc.cts":"eslint",".eslintrc.js":"eslint",".eslintrc.json":"eslint",".eslintrc.json5":"eslint",".eslintrc.jsonc":"eslint",".eslintrc.mjs":"eslint",".eslintrc.mts":"eslint",".eslintrc.toml":"eslint",".eslintrc.ts":"eslint",".eslintrc.yaml":"eslint",".eslintrc.yml":"eslint",".esmrc":"nodejs",".git":"git",".git-blame-ignore":"git",".git-blame-ignore-revs":"git",".git-for-windows-updater":"git",".gitattributes":"git",".gitattributes-global":"git",".gitattributes_global":"git",".gitconfig":"git",".gitignore":"git",".gitignore-global":"git",".gitignore_global":"git",".gitinclude":"git",".gitkeep":"git",".gitmessage":"git",".gitmodules":"git",".gitpreserve":"git",".graphqlconfig":"graphql",".graphqlrc":"graphql",".graphqlrc.cjs":"graphql",".graphqlrc.cts":"graphql",".graphqlrc.js":"graphql",".graphqlrc.json":"graphql",".graphqlrc.json5":"graphql",".graphqlrc.jsonc":"graphql",".graphqlrc.mjs":"graphql",".graphqlrc.mts":"graphql",".graphqlrc.toml":"graphql",".graphqlrc.ts":"graphql",".graphqlrc.yaml":"graphql",".graphqlrc.yml":"graphql",".htaccess":"xml",".htpasswd":"key",".hushlogin":"console",".jsbeautifyrc":"json",".jscsrc":"json",".jshintignore":"settings",".jshintrc":"json",".keep":"git",".lefthook-local.json":"lefthook",".lefthook-local.toml":"lefthook",".lefthook-local.yaml":"lefthook",".lefthook-local.yml":"lefthook",".lefthook.json":"lefthook",".lefthook.toml":"lefthook",".lefthook.yaml":"lefthook",".lefthook.yml":"lefthook",".lefthookrc":"lefthook",".luacheckrc":"lua",".mrconfig":"settings",".node-version":"nodejs",".nowignore":"vercel",".npmignore":"npm",".npmrc":"npm",".nvmrc":"nodejs",".pnpmfile.cjs":"pnpm",".postcssrc":"postcss",".postcssrc.cjs":"postcss",".postcssrc.cts":"postcss",".postcssrc.js":"postcss",".postcssrc.json":"postcss",".postcssrc.json5":"postcss",".postcssrc.jsonc":"postcss",".postcssrc.mjs":"postcss",".postcssrc.mts":"postcss",".postcssrc.toml":"postcss",".postcssrc.ts":"postcss",".postcssrc.yaml":"postcss",".postcssrc.yml":"postcss",".prettierignore":"prettier",".prettierrc":"prettier",".prettierrc.cjs":"prettier",".prettierrc.cts":"prettier",".prettierrc.js":"prettier",".prettierrc.json":"prettier",".prettierrc.json5":"prettier",".prettierrc.jsonc":"prettier",".prettierrc.mjs":"prettier",".prettierrc.mts":"prettier",".prettierrc.toml":"prettier",".prettierrc.ts":"prettier",".prettierrc.yaml":"prettier",".prettierrc.yml":"prettier",".pubignore":"dart",".pylintrc":"python-misc",".python-version":"python-misc",".ruby-version":"ruby",".scrapy":"python-misc",".secrets":"key",".swift-format":"swift",".swift-version":"swift",".swiftformat":"swift",".vars":"tune",".vercelignore":"vercel",".whitesource":"json",".xcode-version":"swift",".yardopts":"settings",".yarn-integrity":"yarn",".yarnclean":"yarn",".yarnrc":"yarn",".yarnrc.yaml":"yarn",".yarnrc.yml":"yarn","APKBUILD":"console","CLAUDE.local.md":"claude","CLAUDE.md":"claude","COMMIT_EDITMSG":"git","MERGE_MSG":"git","PKGBUILD":"console","agents.md":"agent","androidmanifest.xml":"android","appraisals":"ruby","bashrc_Apple_Terminal":"console","berksfile":"ruby","berksfile.lock":"ruby","biome.json":"biome","biome.jsonc":"biome","brewfile":"ruby","bun.lock":"bun","bun.lockb":"bun","bunfig.toml":"bun","capfile":"ruby","cdp.pid":"json","celerybeat-schedule":"python-misc","celerybeat.pid":"python-misc","changelog":"changelog","changelog.md":"changelog","changelog.rst":"changelog","changelog.txt":"changelog","changes":"changelog","changes.md":"changelog","changes.rst":"changelog","changes.txt":"changelog","cheffile":"ruby","commit-msg":"console","compile_flags.txt":"settings","compose.alpha.yaml":"docker","compose.alpha.yml":"docker","compose.beta.yaml":"docker","compose.beta.yml":"docker","compose.ci.yaml":"docker","compose.ci.yml":"docker","compose.dev.yaml":"docker","compose.dev.yml":"docker","compose.development.yaml":"docker","compose.development.yml":"docker","compose.local.yaml":"docker","compose.local.yml":"docker","compose.override.yaml":"docker","compose.override.yml":"docker","compose.prod.yaml":"docker","compose.prod.yml":"docker","compose.production.yaml":"docker","compose.production.yml":"docker","compose.stage.yaml":"docker","compose.stage.yml":"docker","compose.staging.yaml":"docker","compose.staging.yml":"docker","compose.test.yaml":"docker","compose.test.yml":"docker","compose.testing.yaml":"docker","compose.testing.yml":"docker","compose.web.yaml":"docker","compose.web.yml":"docker","compose.worker.yaml":"docker","compose.worker.yml":"docker","compose.yaml":"docker","compose.yml":"docker","composer.lock":"json","containerfile":"docker","containerfile.alpha":"docker","containerfile.beta":"docker","containerfile.ci":"docker","containerfile.dev":"docker","containerfile.development":"docker","containerfile.local":"docker","containerfile.prod":"docker","containerfile.production":"docker","containerfile.stage":"docker","containerfile.staging":"docker","containerfile.test":"docker","containerfile.testing":"docker","containerfile.web":"docker","containerfile.worker":"docker","contributing":"contributing","contributing.md":"contributing","contributing.rst":"contributing","contributing.txt":"contributing","copying":"license","copying.md":"license","copying.rst":"license","copying.txt":"license","copyright":"license","copyright.md":"license","copyright.rst":"license","copyright.txt":"license","dangerfile":"ruby","deliverfile":"ruby","docker-compose.alpha.yaml":"docker","docker-compose.alpha.yml":"docker","docker-compose.beta.yaml":"docker","docker-compose.beta.yml":"docker","docker-compose.ci.yaml":"docker","docker-compose.ci.yml":"docker","docker-compose.dev.yaml":"docker","docker-compose.dev.yml":"docker","docker-compose.development.yaml":"docker","docker-compose.development.yml":"docker","docker-compose.local.yaml":"docker","docker-compose.local.yml":"docker","docker-compose.override.yaml":"docker","docker-compose.override.yml":"docker","docker-compose.prod.yaml":"docker","docker-compose.prod.yml":"docker","docker-compose.production.yaml":"docker","docker-compose.production.yml":"docker","docker-compose.stage.yaml":"docker","docker-compose.stage.yml":"docker","docker-compose.staging.yaml":"docker","docker-compose.staging.yml":"docker","docker-compose.test.yaml":"docker","docker-compose.test.yml":"docker","docker-compose.testing.yaml":"docker","docker-compose.testing.yml":"docker","docker-compose.web.yaml":"docker","docker-compose.web.yml":"docker","docker-compose.worker.yaml":"docker","docker-compose.worker.yml":"docker","docker-compose.yaml":"docker","docker-compose.yml":"docker","dockerfile":"docker","dockerfile.alpha":"docker","dockerfile.beta":"docker","dockerfile.ci":"docker","dockerfile.dev":"docker","dockerfile.development":"docker","dockerfile.local":"docker","dockerfile.prod":"docker","dockerfile.production":"docker","dockerfile.stage":"docker","dockerfile.staging":"docker","dockerfile.test":"docker","dockerfile.testing":"docker","dockerfile.web":"docker","dockerfile.windows":"docker","dockerfile.worker":"docker","eslint-options.js":"eslint","eslint.config.cjs":"eslint","eslint.config.cts":"eslint","eslint.config.js":"eslint","eslint.config.json":"eslint","eslint.config.json5":"eslint","eslint.config.jsonc":"eslint","eslint.config.mjs":"eslint","eslint.config.mts":"eslint","eslint.config.toml":"eslint","eslint.config.ts":"eslint","eslint.config.yaml":"eslint","eslint.config.yml":"eslint","favicon.ico":"favicon","git-history":"git","git-rebase-todo":"git","gnumakefile":"makefile","go.mod":"go-mod","go.sum":"go-mod","go.work":"go-mod","go.work.sum":"go-mod","graphql.config.cjs":"graphql","graphql.config.cts":"graphql","graphql.config.js":"graphql","graphql.config.json":"graphql","graphql.config.json5":"graphql","graphql.config.jsonc":"graphql","graphql.config.mjs":"graphql","graphql.config.mts":"graphql","graphql.config.toml":"graphql","graphql.config.ts":"graphql","graphql.config.yaml":"graphql","graphql.config.yml":"graphql","guardfile":"ruby","gymfile":"ruby","hobofile":"ruby","jakefile":"javascript","jsconfig.json":"jsconfig","kbuild":"makefile","lefthook-local.json":"lefthook","lefthook-local.toml":"lefthook","lefthook-local.yaml":"lefthook","lefthook-local.yml":"lefthook","lefthook.json":"lefthook","lefthook.toml":"lefthook","lefthook.yaml":"lefthook","lefthook.yml":"lefthook","lefthookrc":"lefthook","licence":"license","licence-agpl":"license","licence-apache":"license","licence-bsd":"license","licence-gpl":"license","licence-lgpl":"license","licence-mit":"license","licence.md":"license","licence.rst":"license","licence.txt":"license","license":"license","license-agpl":"license","license-apache":"license","license-bsd":"license","license-gpl":"license","license-lgpl":"license","license-mit":"license","license.md":"license","license.rst":"license","license.txt":"license","makefile":"makefile","manifest.in":"python-misc","manifest.mf":"settings","matchfile":"ruby","next.config.js":"next","next.config.mjs":"next","next.config.mts":"next","next.config.ts":"next","now.json":"vercel","package-lock.json":"nodejs","package.json":"nodejs","pipfile":"python-misc","playwright-ct.config.cjs":"playwright","playwright-ct.config.cts":"playwright","playwright-ct.config.js":"playwright","playwright-ct.config.mjs":"playwright","playwright-ct.config.mts":"playwright","playwright-ct.config.ts":"playwright","playwright.config.base.cjs":"playwright","playwright.config.base.cts":"playwright","playwright.config.base.js":"playwright","playwright.config.base.mjs":"playwright","playwright.config.base.mts":"playwright","playwright.config.base.ts":"playwright","playwright.config.cjs":"playwright","playwright.config.cts":"playwright","playwright.config.js":"playwright","playwright.config.mjs":"playwright","playwright.config.mts":"playwright","playwright.config.ts":"playwright","pnpm-lock.yaml":"pnpm","pnpm-workspace.yaml":"pnpm","podfile":"ruby","post-merge":"console","postcss.config.cjs":"postcss","postcss.config.cts":"postcss","postcss.config.js":"postcss","postcss.config.json":"postcss","postcss.config.json5":"postcss","postcss.config.jsonc":"postcss","postcss.config.mjs":"postcss","postcss.config.mts":"postcss","postcss.config.toml":"postcss","postcss.config.ts":"postcss","postcss.config.yaml":"postcss","postcss.config.yml":"postcss","pre-commit":"console","pre-push":"console","prettier.config.cjs":"prettier","prettier.config.cts":"prettier","prettier.config.js":"prettier","prettier.config.json":"prettier","prettier.config.json5":"prettier","prettier.config.jsonc":"prettier","prettier.config.mjs":"prettier","prettier.config.mts":"prettier","prettier.config.toml":"prettier","prettier.config.ts":"prettier","prettier.config.yaml":"prettier","prettier.config.yml":"prettier","prisma.config.cjs":"prisma","prisma.config.cts":"prisma","prisma.config.js":"prisma","prisma.config.mjs":"prisma","prisma.config.mts":"prisma","prisma.config.ts":"prisma","prisma.yml":"prisma","prisma7.config.cjs":"prisma","prisma7.config.cts":"prisma","prisma7.config.js":"prisma","prisma7.config.mjs":"prisma","prisma7.config.mts":"prisma","prisma7.config.ts":"prisma","puppetfile":"ruby","py.typed":"python-misc","pylintrc":"python-misc","pyproject.toml":"python-misc","rakefile":"ruby","rantfile":"ruby","readme":"readme","readme.md":"readme","readme.rst":"readme","readme.txt":"readme","requirements.txt":"python-misc","robots.txt":"robots","scanfile":"ruby","security":"lock","security.md":"lock","security.txt":"lock","sha256sums":"key","snapfile":"ruby","svelte.config.cjs":"svelte","svelte.config.cts":"svelte","svelte.config.js":"svelte","svelte.config.mjs":"svelte","svelte.config.mts":"svelte","svelte.config.ts":"svelte","tailwind.config.cjs":"tailwindcss","tailwind.config.cts":"tailwindcss","tailwind.config.js":"tailwindcss","tailwind.config.mjs":"tailwindcss","tailwind.config.mts":"tailwindcss","tailwind.config.ts":"tailwindcss","tailwind.js":"tailwindcss","tailwind.ts":"tailwindcss","thorfile":"ruby","tsconfig.app.json":"tsconfig","tsconfig.base.json":"tsconfig","tsconfig.build.json":"tsconfig","tsconfig.cjs.json":"tsconfig","tsconfig.client.json":"tsconfig","tsconfig.config.json":"tsconfig","tsconfig.declaration.json":"tsconfig","tsconfig.dev.json":"tsconfig","tsconfig.doc.json":"tsconfig","tsconfig.e2e.json":"tsconfig","tsconfig.editor.json":"tsconfig","tsconfig.eslint.json":"tsconfig","tsconfig.esm.json":"tsconfig","tsconfig.json":"tsconfig","tsconfig.lib.json":"tsconfig","tsconfig.lib.prod.json":"tsconfig","tsconfig.main.json":"tsconfig","tsconfig.mjs.json":"tsconfig","tsconfig.node.json":"tsconfig","tsconfig.paths.json":"tsconfig","tsconfig.prod.json":"tsconfig","tsconfig.renderer.json":"tsconfig","tsconfig.server.json":"tsconfig","tsconfig.spec.json":"tsconfig","tsconfig.test.json":"tsconfig","tsconfig.vitest.json":"tsconfig","tsconfig.web.json":"tsconfig","tsconfig.webworker.json":"tsconfig","tsconfig.worker.json":"tsconfig","turbo.json":"turborepo","turbo.jsonc":"turborepo","vercel.json":"vercel","vercel.ts":"vercel","vite.config.cjs":"vite","vite.config.cts":"vite","vite.config.js":"vite","vite.config.mjs":"vite","vite.config.mts":"vite","vite.config.ts":"vite","vitest.config.cjs":"vitest","vitest.config.cts":"vitest","vitest.config.js":"vitest","vitest.config.mjs":"vitest","vitest.config.mts":"vitest","vitest.config.ts":"vitest","vitest.e2e.config.cjs":"vitest","vitest.e2e.config.cts":"vitest","vitest.e2e.config.js":"vitest","vitest.e2e.config.mjs":"vitest","vitest.e2e.config.mts":"vitest","vitest.e2e.config.ts":"vitest","vitest.unit.config.cjs":"vitest","vitest.unit.config.cts":"vitest","vitest.unit.config.js":"vitest","vitest.unit.config.mjs":"vitest","vitest.unit.config.mts":"vitest","vitest.unit.config.ts":"vitest","vitest.workspace.cjs":"vitest","vitest.workspace.cts":"vitest","vitest.workspace.js":"vitest","vitest.workspace.mjs":"vitest","vitest.workspace.mts":"vitest","vitest.workspace.ts":"vitest","yarn-error.log":"yarn","yarn.lock":"yarn","zlogin":"console","zlogout":"console","zprofile":"console","zshenv":"console","zshrc":"console","zshrc_Apple_Terminal":"console"},"folders":{"@types":"folder-typescript","META-INF":"folder-config","api":"folder-api","apis":"folder-api","app":"folder-app","application":"folder-app","applications":"folder-app","apps":"folder-app","article":"folder-docs","articles":"folder-docs","asset":"folder-resource","assets":"folder-resource","backend":"folder-server","backends":"folder-server","bin":"folder-dist","blog":"folder-docs","browser":"folder-public","browsers":"folder-public","build":"folder-dist","builds":"folder-dist","built":"folder-dist","cache":"folder-temp","cached":"folder-temp","cam":"folder-images","camera":"folder-images","cfg":"folder-config","cfgs":"folder-config","client":"folder-client","clients":"folder-client","code":"folder-src","compiled":"folder-dist","components":"folder-components","conf":"folder-config","config":"folder-config","configs":"folder-config","configuration":"folder-config","configurations":"folder-config","confs":"folder-config","coverage":"folder-coverage","crates":"folder-lib","css":"folder-css","cts":"folder-typescript","data":"folder-database","database":"folder-database","databases":"folder-database","db":"folder-database","dependencies":"folder-packages","devpackages":"folder-packages","diary":"folder-docs","dist":"folder-dist","distribution":"folder-dist","doc":"folder-docs","docs":"folder-docs","document":"folder-docs","documentation":"folder-docs","documents":"folder-docs","e2e":"folder-coverage","external":"folder-lib","externals":"folder-lib","fig":"folder-images","figs":"folder-images","figure":"folder-images","figures":"folder-images","font":"folder-font","fonts":"folder-font","fragments":"folder-components","frontend":"folder-client","frontends":"folder-client","git":"folder-git","githooks":"folder-git","github":"folder-github","github/ISSUE_TEMPLATE":"folder-template","github/PULL_REQUEST_TEMPLATE":"folder-template","hook":"folder-hook","hooks":"folder-hook","html":"folder-views","i18n":"folder-i18n","ico":"folder-images","icon":"folder-images","icons":"folder-images","icos":"folder-images","image":"folder-images","images":"folder-images","img":"folder-images","imgs":"folder-images","infra":"folder-server","infrastructure":"folder-server","integration-test":"folder-coverage","integration-tests":"folder-coverage","internationalization":"folder-i18n","inventories":"folder-server","inventory":"folder-server","it":"folder-coverage","knowledge":"folder-docs","l10n":"folder-i18n","lang":"folder-i18n","langs":"folder-i18n","language":"folder-i18n","languages":"folder-i18n","layout":"folder-layout","layouts":"folder-layout","lib":"folder-lib","lib64":"folder-lib","libraries":"folder-lib","library":"folder-lib","libs":"folder-lib","locale":"folder-i18n","locales":"folder-i18n","localization":"folder-i18n","log":"folder-log","logging":"folder-log","logs":"folder-log","middleware":"folder-middleware","middlewares":"folder-middleware","migration":"folder-migrations","migrations":"folder-migrations","mts":"folder-typescript","navigation":"folder-routes","navigations":"folder-routes","news":"folder-docs","node":"folder-node","node_modules":"folder-node","nodejs":"folder-node","note":"folder-docs","notes":"folder-docs","nyc-output":"folder-coverage","nyc_output":"folder-coverage","option":"folder-config","options":"folder-config","out":"folder-dist","output":"folder-dist","outputs":"folder-dist","package":"folder-packages","packages":"folder-packages","page":"folder-views","pages":"folder-views","patches":"folder-git","photo":"folder-images","photograph":"folder-images","photographs":"folder-images","photos":"folder-images","pic":"folder-images","pics":"folder-images","picture":"folder-images","pictures":"folder-images","pkg":"folder-packages","pkgs":"folder-packages","post":"folder-docs","posts":"folder-docs","pref":"folder-config","preference":"folder-config","preferences":"folder-config","prefs":"folder-config","prisma":"folder-prisma","prisma/schema":"folder-prisma","properties":"folder-config","props":"folder-config","proxy":"folder-public","public":"folder-public","public_html":"folder-views","pwa":"folder-client","release":"folder-dist","report":"folder-resource","reports":"folder-resource","res":"folder-resource","resource":"folder-resource","resources":"folder-resource","restapi":"folder-api","router":"folder-routes","routers":"folder-routes","routes":"folder-routes","routing":"folder-routes","screen":"folder-views","screengrab":"folder-images","screengrabs":"folder-images","screens":"folder-views","screenshot":"folder-images","screenshots":"folder-images","script":"folder-scripts","scripting":"folder-scripts","scripts":"folder-scripts","server":"folder-server","serverpackages":"folder-packages","servers":"folder-server","setting":"folder-config","settings":"folder-config","site":"folder-public","snapshots":"folder-test","source":"folder-src","sources":"folder-src","spa":"folder-client","spec":"folder-test","specs":"folder-test","sql":"folder-database","src":"folder-src","srcs":"folder-src","static":"folder-resource","storage":"folder-database","store":"folder-store","stores":"folder-store","style":"folder-css","styles":"folder-css","stylesheet":"folder-css","stylesheets":"folder-css","submodules":"folder-git","temp":"folder-temp","template":"folder-template","templates":"folder-template","test":"folder-test","testfiles":"folder-test","testing":"folder-test","tests":"folder-test","texture":"folder-images","textures":"folder-images","third-party":"folder-lib","thirdparty":"folder-lib","tmp":"folder-temp","translate":"folder-i18n","translation":"folder-i18n","translations":"folder-i18n","ts":"folder-typescript","tx":"folder-i18n","typeface":"folder-font","typefaces":"folder-font","types":"folder-typescript","typescript":"folder-typescript","typings":"folder-typescript","util":"folder-utils","utilities":"folder-utils","utility":"folder-utils","utils":"folder-utils","vendor":"folder-lib","vendors":"folder-lib","view":"folder-views","views":"folder-views","vscode":"folder-vscode","vscode-test":"folder-vscode","web":"folder-public","website":"folder-public","websites":"folder-public","widget":"folder-components","widgets":"folder-components","wiki":"folder-docs","www":"folder-public","wwwroot":"folder-public","xtask":"folder-scripts"},"light":{"extensions":{"ai":"adobe-illustrator_light","ait":"adobe-illustrator_light","psb":"adobe-photoshop_light","psd":"adobe-photoshop_light","psdt":"adobe-photoshop_light","toml":"toml_light","tosd":"toml_light"},"fileNames":{".bun-version":"bun_light",".nowignore":"vercel_light",".pnpmfile.cjs":"pnpm_light",".vercelignore":"vercel_light","bun.lock":"bun_light","bun.lockb":"bun_light","bunfig.toml":"bun_light","next.config.js":"next_light","next.config.mjs":"next_light","next.config.mts":"next_light","next.config.ts":"next_light","now.json":"vercel_light","pnpm-lock.yaml":"pnpm_light","pnpm-workspace.yaml":"pnpm_light","turbo.json":"turborepo_light","turbo.jsonc":"turborepo_light","vercel.json":"vercel_light","vercel.ts":"vercel_light"},"folders":{}}} satisfies import("./resolve").FileIconMap;

import i_adobe_illustrator from "./icons/adobe-illustrator";
import i_adobe_illustrator_light from "./icons/adobe-illustrator_light";
import i_adobe_photoshop from "./icons/adobe-photoshop";
import i_adobe_photoshop_light from "./icons/adobe-photoshop_light";
import i_agent from "./icons/agent";
import i_android from "./icons/android";
import i_astro from "./icons/astro";
import i_audio from "./icons/audio";
import i_biome from "./icons/biome";
import i_bun from "./icons/bun";
import i_bun_light from "./icons/bun_light";
import i_c from "./icons/c";
import i_certificate from "./icons/certificate";
import i_changelog from "./icons/changelog";
import i_claude from "./icons/claude";
import i_console from "./icons/console";
import i_contributing from "./icons/contributing";
import i_cpp from "./icons/cpp";
import i_csharp from "./icons/csharp";
import i_css from "./icons/css";
import i_css_map from "./icons/css-map";
import i_dart from "./icons/dart";
import i_database from "./icons/database";
import i_diff from "./icons/diff";
import i_disc from "./icons/disc";
import i_docker from "./icons/docker";
import i_document from "./icons/document";
import i_editorconfig from "./icons/editorconfig";
import i_epub from "./icons/epub";
import i_eslint from "./icons/eslint";
import i_exe from "./icons/exe";
import i_favicon from "./icons/favicon";
import i_figma from "./icons/figma";
import i_file from "./icons/file";
import i_folder from "./icons/folder";
import i_folder_api from "./icons/folder-api";
import i_folder_api_open from "./icons/folder-api-open";
import i_folder_app from "./icons/folder-app";
import i_folder_app_open from "./icons/folder-app-open";
import i_folder_client from "./icons/folder-client";
import i_folder_client_open from "./icons/folder-client-open";
import i_folder_components from "./icons/folder-components";
import i_folder_components_open from "./icons/folder-components-open";
import i_folder_config from "./icons/folder-config";
import i_folder_config_open from "./icons/folder-config-open";
import i_folder_coverage from "./icons/folder-coverage";
import i_folder_coverage_open from "./icons/folder-coverage-open";
import i_folder_css from "./icons/folder-css";
import i_folder_css_open from "./icons/folder-css-open";
import i_folder_database from "./icons/folder-database";
import i_folder_database_open from "./icons/folder-database-open";
import i_folder_dist from "./icons/folder-dist";
import i_folder_dist_open from "./icons/folder-dist-open";
import i_folder_docs from "./icons/folder-docs";
import i_folder_docs_open from "./icons/folder-docs-open";
import i_folder_font from "./icons/folder-font";
import i_folder_font_open from "./icons/folder-font-open";
import i_folder_git from "./icons/folder-git";
import i_folder_git_open from "./icons/folder-git-open";
import i_folder_github from "./icons/folder-github";
import i_folder_github_open from "./icons/folder-github-open";
import i_folder_hook from "./icons/folder-hook";
import i_folder_hook_open from "./icons/folder-hook-open";
import i_folder_i18n from "./icons/folder-i18n";
import i_folder_i18n_open from "./icons/folder-i18n-open";
import i_folder_images from "./icons/folder-images";
import i_folder_images_open from "./icons/folder-images-open";
import i_folder_layout from "./icons/folder-layout";
import i_folder_layout_open from "./icons/folder-layout-open";
import i_folder_lib from "./icons/folder-lib";
import i_folder_lib_open from "./icons/folder-lib-open";
import i_folder_log from "./icons/folder-log";
import i_folder_log_open from "./icons/folder-log-open";
import i_folder_middleware from "./icons/folder-middleware";
import i_folder_middleware_open from "./icons/folder-middleware-open";
import i_folder_migrations from "./icons/folder-migrations";
import i_folder_migrations_open from "./icons/folder-migrations-open";
import i_folder_node from "./icons/folder-node";
import i_folder_node_open from "./icons/folder-node-open";
import i_folder_open from "./icons/folder-open";
import i_folder_packages from "./icons/folder-packages";
import i_folder_packages_open from "./icons/folder-packages-open";
import i_folder_prisma from "./icons/folder-prisma";
import i_folder_prisma_open from "./icons/folder-prisma-open";
import i_folder_public from "./icons/folder-public";
import i_folder_public_open from "./icons/folder-public-open";
import i_folder_resource from "./icons/folder-resource";
import i_folder_resource_open from "./icons/folder-resource-open";
import i_folder_routes from "./icons/folder-routes";
import i_folder_routes_open from "./icons/folder-routes-open";
import i_folder_scripts from "./icons/folder-scripts";
import i_folder_scripts_open from "./icons/folder-scripts-open";
import i_folder_server from "./icons/folder-server";
import i_folder_server_open from "./icons/folder-server-open";
import i_folder_src from "./icons/folder-src";
import i_folder_src_open from "./icons/folder-src-open";
import i_folder_store from "./icons/folder-store";
import i_folder_store_open from "./icons/folder-store-open";
import i_folder_temp from "./icons/folder-temp";
import i_folder_temp_open from "./icons/folder-temp-open";
import i_folder_template from "./icons/folder-template";
import i_folder_template_open from "./icons/folder-template-open";
import i_folder_test from "./icons/folder-test";
import i_folder_test_open from "./icons/folder-test-open";
import i_folder_typescript from "./icons/folder-typescript";
import i_folder_typescript_open from "./icons/folder-typescript-open";
import i_folder_utils from "./icons/folder-utils";
import i_folder_utils_open from "./icons/folder-utils-open";
import i_folder_views from "./icons/folder-views";
import i_folder_views_open from "./icons/folder-views-open";
import i_folder_vscode from "./icons/folder-vscode";
import i_folder_vscode_open from "./icons/folder-vscode-open";
import i_font from "./icons/font";
import i_git from "./icons/git";
import i_go from "./icons/go";
import i_go_mod from "./icons/go-mod";
import i_graphql from "./icons/graphql";
import i_h from "./icons/h";
import i_hpp from "./icons/hpp";
import i_html from "./icons/html";
import i_image from "./icons/image";
import i_java from "./icons/java";
import i_javascript from "./icons/javascript";
import i_javascript_map from "./icons/javascript-map";
import i_jsconfig from "./icons/jsconfig";
import i_json from "./icons/json";
import i_jupyter from "./icons/jupyter";
import i_key from "./icons/key";
import i_kotlin from "./icons/kotlin";
import i_lefthook from "./icons/lefthook";
import i_less from "./icons/less";
import i_license from "./icons/license";
import i_lock from "./icons/lock";
import i_log from "./icons/log";
import i_lua from "./icons/lua";
import i_makefile from "./icons/makefile";
import i_markdown from "./icons/markdown";
import i_mdx from "./icons/mdx";
import i_next from "./icons/next";
import i_next_light from "./icons/next_light";
import i_nodejs from "./icons/nodejs";
import i_npm from "./icons/npm";
import i_pdf from "./icons/pdf";
import i_php from "./icons/php";
import i_playwright from "./icons/playwright";
import i_pnpm from "./icons/pnpm";
import i_pnpm_light from "./icons/pnpm_light";
import i_postcss from "./icons/postcss";
import i_powerpoint from "./icons/powerpoint";
import i_powershell from "./icons/powershell";
import i_prettier from "./icons/prettier";
import i_prisma from "./icons/prisma";
import i_proto from "./icons/proto";
import i_python from "./icons/python";
import i_python_misc from "./icons/python-misc";
import i_r from "./icons/r";
import i_react from "./icons/react";
import i_react_ts from "./icons/react_ts";
import i_readme from "./icons/readme";
import i_robots from "./icons/robots";
import i_ruby from "./icons/ruby";
import i_rust from "./icons/rust";
import i_sass from "./icons/sass";
import i_settings from "./icons/settings";
import i_sketch from "./icons/sketch";
import i_storybook from "./icons/storybook";
import i_svelte from "./icons/svelte";
import i_svg from "./icons/svg";
import i_swift from "./icons/swift";
import i_table from "./icons/table";
import i_tailwindcss from "./icons/tailwindcss";
import i_terraform from "./icons/terraform";
import i_test_jsx from "./icons/test-jsx";
import i_test_ts from "./icons/test-ts";
import i_toml from "./icons/toml";
import i_toml_light from "./icons/toml_light";
import i_tsconfig from "./icons/tsconfig";
import i_tune from "./icons/tune";
import i_turborepo from "./icons/turborepo";
import i_turborepo_light from "./icons/turborepo_light";
import i_typescript from "./icons/typescript";
import i_typescript_def from "./icons/typescript-def";
import i_vercel from "./icons/vercel";
import i_vercel_light from "./icons/vercel_light";
import i_video from "./icons/video";
import i_vite from "./icons/vite";
import i_vitest from "./icons/vitest";
import i_vue from "./icons/vue";
import i_webassembly from "./icons/webassembly";
import i_word from "./icons/word";
import i_xml from "./icons/xml";
import i_yaml from "./icons/yaml";
import i_yarn from "./icons/yarn";
import i_zip from "./icons/zip";

export const liteFileIcons: FileIconSet = {
  map: liteMap,
  icons: {
    "adobe-illustrator": i_adobe_illustrator,
    "adobe-illustrator_light": i_adobe_illustrator_light,
    "adobe-photoshop": i_adobe_photoshop,
    "adobe-photoshop_light": i_adobe_photoshop_light,
    "agent": i_agent,
    "android": i_android,
    "astro": i_astro,
    "audio": i_audio,
    "biome": i_biome,
    "bun": i_bun,
    "bun_light": i_bun_light,
    "c": i_c,
    "certificate": i_certificate,
    "changelog": i_changelog,
    "claude": i_claude,
    "console": i_console,
    "contributing": i_contributing,
    "cpp": i_cpp,
    "csharp": i_csharp,
    "css": i_css,
    "css-map": i_css_map,
    "dart": i_dart,
    "database": i_database,
    "diff": i_diff,
    "disc": i_disc,
    "docker": i_docker,
    "document": i_document,
    "editorconfig": i_editorconfig,
    "epub": i_epub,
    "eslint": i_eslint,
    "exe": i_exe,
    "favicon": i_favicon,
    "figma": i_figma,
    "file": i_file,
    "folder": i_folder,
    "folder-api": i_folder_api,
    "folder-api-open": i_folder_api_open,
    "folder-app": i_folder_app,
    "folder-app-open": i_folder_app_open,
    "folder-client": i_folder_client,
    "folder-client-open": i_folder_client_open,
    "folder-components": i_folder_components,
    "folder-components-open": i_folder_components_open,
    "folder-config": i_folder_config,
    "folder-config-open": i_folder_config_open,
    "folder-coverage": i_folder_coverage,
    "folder-coverage-open": i_folder_coverage_open,
    "folder-css": i_folder_css,
    "folder-css-open": i_folder_css_open,
    "folder-database": i_folder_database,
    "folder-database-open": i_folder_database_open,
    "folder-dist": i_folder_dist,
    "folder-dist-open": i_folder_dist_open,
    "folder-docs": i_folder_docs,
    "folder-docs-open": i_folder_docs_open,
    "folder-font": i_folder_font,
    "folder-font-open": i_folder_font_open,
    "folder-git": i_folder_git,
    "folder-git-open": i_folder_git_open,
    "folder-github": i_folder_github,
    "folder-github-open": i_folder_github_open,
    "folder-hook": i_folder_hook,
    "folder-hook-open": i_folder_hook_open,
    "folder-i18n": i_folder_i18n,
    "folder-i18n-open": i_folder_i18n_open,
    "folder-images": i_folder_images,
    "folder-images-open": i_folder_images_open,
    "folder-layout": i_folder_layout,
    "folder-layout-open": i_folder_layout_open,
    "folder-lib": i_folder_lib,
    "folder-lib-open": i_folder_lib_open,
    "folder-log": i_folder_log,
    "folder-log-open": i_folder_log_open,
    "folder-middleware": i_folder_middleware,
    "folder-middleware-open": i_folder_middleware_open,
    "folder-migrations": i_folder_migrations,
    "folder-migrations-open": i_folder_migrations_open,
    "folder-node": i_folder_node,
    "folder-node-open": i_folder_node_open,
    "folder-open": i_folder_open,
    "folder-packages": i_folder_packages,
    "folder-packages-open": i_folder_packages_open,
    "folder-prisma": i_folder_prisma,
    "folder-prisma-open": i_folder_prisma_open,
    "folder-public": i_folder_public,
    "folder-public-open": i_folder_public_open,
    "folder-resource": i_folder_resource,
    "folder-resource-open": i_folder_resource_open,
    "folder-routes": i_folder_routes,
    "folder-routes-open": i_folder_routes_open,
    "folder-scripts": i_folder_scripts,
    "folder-scripts-open": i_folder_scripts_open,
    "folder-server": i_folder_server,
    "folder-server-open": i_folder_server_open,
    "folder-src": i_folder_src,
    "folder-src-open": i_folder_src_open,
    "folder-store": i_folder_store,
    "folder-store-open": i_folder_store_open,
    "folder-temp": i_folder_temp,
    "folder-temp-open": i_folder_temp_open,
    "folder-template": i_folder_template,
    "folder-template-open": i_folder_template_open,
    "folder-test": i_folder_test,
    "folder-test-open": i_folder_test_open,
    "folder-typescript": i_folder_typescript,
    "folder-typescript-open": i_folder_typescript_open,
    "folder-utils": i_folder_utils,
    "folder-utils-open": i_folder_utils_open,
    "folder-views": i_folder_views,
    "folder-views-open": i_folder_views_open,
    "folder-vscode": i_folder_vscode,
    "folder-vscode-open": i_folder_vscode_open,
    "font": i_font,
    "git": i_git,
    "go": i_go,
    "go-mod": i_go_mod,
    "graphql": i_graphql,
    "h": i_h,
    "hpp": i_hpp,
    "html": i_html,
    "image": i_image,
    "java": i_java,
    "javascript": i_javascript,
    "javascript-map": i_javascript_map,
    "jsconfig": i_jsconfig,
    "json": i_json,
    "jupyter": i_jupyter,
    "key": i_key,
    "kotlin": i_kotlin,
    "lefthook": i_lefthook,
    "less": i_less,
    "license": i_license,
    "lock": i_lock,
    "log": i_log,
    "lua": i_lua,
    "makefile": i_makefile,
    "markdown": i_markdown,
    "mdx": i_mdx,
    "next": i_next,
    "next_light": i_next_light,
    "nodejs": i_nodejs,
    "npm": i_npm,
    "pdf": i_pdf,
    "php": i_php,
    "playwright": i_playwright,
    "pnpm": i_pnpm,
    "pnpm_light": i_pnpm_light,
    "postcss": i_postcss,
    "powerpoint": i_powerpoint,
    "powershell": i_powershell,
    "prettier": i_prettier,
    "prisma": i_prisma,
    "proto": i_proto,
    "python": i_python,
    "python-misc": i_python_misc,
    "r": i_r,
    "react": i_react,
    "react_ts": i_react_ts,
    "readme": i_readme,
    "robots": i_robots,
    "ruby": i_ruby,
    "rust": i_rust,
    "sass": i_sass,
    "settings": i_settings,
    "sketch": i_sketch,
    "storybook": i_storybook,
    "svelte": i_svelte,
    "svg": i_svg,
    "swift": i_swift,
    "table": i_table,
    "tailwindcss": i_tailwindcss,
    "terraform": i_terraform,
    "test-jsx": i_test_jsx,
    "test-ts": i_test_ts,
    "toml": i_toml,
    "toml_light": i_toml_light,
    "tsconfig": i_tsconfig,
    "tune": i_tune,
    "turborepo": i_turborepo,
    "turborepo_light": i_turborepo_light,
    "typescript": i_typescript,
    "typescript-def": i_typescript_def,
    "vercel": i_vercel,
    "vercel_light": i_vercel_light,
    "video": i_video,
    "vite": i_vite,
    "vitest": i_vitest,
    "vue": i_vue,
    "webassembly": i_webassembly,
    "word": i_word,
    "xml": i_xml,
    "yaml": i_yaml,
    "yarn": i_yarn,
    "zip": i_zip,
  },
};
