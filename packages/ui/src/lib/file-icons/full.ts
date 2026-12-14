/*
 * 完整版（Electron、Tauri 等桌面应用）：全部图标随页面一起打包，离线可用，体积约 1 MB。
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
import { fullFileIconMap } from "./map-full";
import i_3d from "./icons/3d";
import i_abap from "./icons/abap";
import i_abc from "./icons/abc";
import i_actionscript from "./icons/actionscript";
import i_ada from "./icons/ada";
import i_adobe_illustrator from "./icons/adobe-illustrator";
import i_adobe_illustrator_light from "./icons/adobe-illustrator_light";
import i_adobe_photoshop from "./icons/adobe-photoshop";
import i_adobe_photoshop_light from "./icons/adobe-photoshop_light";
import i_adobe_swc from "./icons/adobe-swc";
import i_adonis from "./icons/adonis";
import i_advpl from "./icons/advpl";
import i_advpl_include from "./icons/advpl-include";
import i_advpl_ptm from "./icons/advpl-ptm";
import i_advpl_tlpp from "./icons/advpl-tlpp";
import i_agent from "./icons/agent";
import i_amplify from "./icons/amplify";
import i_android from "./icons/android";
import i_angular from "./icons/angular";
import i_angular_component from "./icons/angular-component";
import i_angular_directive from "./icons/angular-directive";
import i_angular_guard from "./icons/angular-guard";
import i_angular_interceptor from "./icons/angular-interceptor";
import i_angular_pipe from "./icons/angular-pipe";
import i_angular_resolver from "./icons/angular-resolver";
import i_angular_service from "./icons/angular-service";
import i_antlr from "./icons/antlr";
import i_apiblueprint from "./icons/apiblueprint";
import i_apollo from "./icons/apollo";
import i_applescript from "./icons/applescript";
import i_apps_script from "./icons/apps-script";
import i_appveyor from "./icons/appveyor";
import i_appwrite from "./icons/appwrite";
import i_architecture from "./icons/architecture";
import i_arduino from "./icons/arduino";
import i_asciidoc from "./icons/asciidoc";
import i_assembly from "./icons/assembly";
import i_astro from "./icons/astro";
import i_astro_config from "./icons/astro-config";
import i_astyle from "./icons/astyle";
import i_audio from "./icons/audio";
import i_aurelia from "./icons/aurelia";
import i_authors from "./icons/authors";
import i_auto from "./icons/auto";
import i_auto_light from "./icons/auto_light";
import i_autohotkey from "./icons/autohotkey";
import i_autoit from "./icons/autoit";
import i_azure from "./icons/azure";
import i_azure_pipelines from "./icons/azure-pipelines";
import i_babel from "./icons/babel";
import i_ballerina from "./icons/ballerina";
import i_bashly from "./icons/bashly";
import i_bashly_settings from "./icons/bashly-settings";
import i_bashly_settings_light from "./icons/bashly-settings_light";
import i_bashly_strings from "./icons/bashly-strings";
import i_bashly_strings_light from "./icons/bashly-strings_light";
import i_bazel from "./icons/bazel";
import i_bbx from "./icons/bbx";
import i_beancount from "./icons/beancount";
import i_bench_js from "./icons/bench-js";
import i_bench_jsx from "./icons/bench-jsx";
import i_bench_ts from "./icons/bench-ts";
import i_bibliography from "./icons/bibliography";
import i_bibtex_style from "./icons/bibtex-style";
import i_bicep from "./icons/bicep";
import i_biome from "./icons/biome";
import i_bitbucket from "./icons/bitbucket";
import i_bithound from "./icons/bithound";
import i_blender from "./icons/blender";
import i_blink from "./icons/blink";
import i_blink_light from "./icons/blink_light";
import i_blitz from "./icons/blitz";
import i_bower from "./icons/bower";
import i_brainfuck from "./icons/brainfuck";
import i_browserlist from "./icons/browserlist";
import i_browserlist_light from "./icons/browserlist_light";
import i_bruno from "./icons/bruno";
import i_buck from "./icons/buck";
import i_bucklescript from "./icons/bucklescript";
import i_buildkite from "./icons/buildkite";
import i_bun from "./icons/bun";
import i_bun_light from "./icons/bun_light";
import i_c from "./icons/c";
import i_c3 from "./icons/c3";
import i_cabal from "./icons/cabal";
import i_caddy from "./icons/caddy";
import i_cadence from "./icons/cadence";
import i_cairo from "./icons/cairo";
import i_cake from "./icons/cake";
import i_capacitor from "./icons/capacitor";
import i_capnp from "./icons/capnp";
import i_cbx from "./icons/cbx";
import i_cds from "./icons/cds";
import i_certificate from "./icons/certificate";
import i_changelog from "./icons/changelog";
import i_chess from "./icons/chess";
import i_chess_light from "./icons/chess_light";
import i_chromatic from "./icons/chromatic";
import i_chrome from "./icons/chrome";
import i_circleci from "./icons/circleci";
import i_circleci_light from "./icons/circleci_light";
import i_citation from "./icons/citation";
import i_clangd from "./icons/clangd";
import i_claude from "./icons/claude";
import i_cline from "./icons/cline";
import i_clojure from "./icons/clojure";
import i_cloudfoundry from "./icons/cloudfoundry";
import i_cmake from "./icons/cmake";
import i_coala from "./icons/coala";
import i_cobol from "./icons/cobol";
import i_coconut from "./icons/coconut";
import i_code_climate from "./icons/code-climate";
import i_code_climate_light from "./icons/code-climate_light";
import i_codecov from "./icons/codecov";
import i_codeowners from "./icons/codeowners";
import i_coderabbit_ai from "./icons/coderabbit-ai";
import i_coffee from "./icons/coffee";
import i_coldfusion from "./icons/coldfusion";
import i_coloredpetrinets from "./icons/coloredpetrinets";
import i_command from "./icons/command";
import i_commitizen from "./icons/commitizen";
import i_commitlint from "./icons/commitlint";
import i_concourse from "./icons/concourse";
import i_conduct from "./icons/conduct";
import i_console from "./icons/console";
import i_container from "./icons/container";
import i_contentlayer from "./icons/contentlayer";
import i_context from "./icons/context";
import i_contributing from "./icons/contributing";
import i_controller from "./icons/controller";
import i_copilot from "./icons/copilot";
import i_copilot_light from "./icons/copilot_light";
import i_cpp from "./icons/cpp";
import i_craco from "./icons/craco";
import i_credits from "./icons/credits";
import i_crystal from "./icons/crystal";
import i_crystal_light from "./icons/crystal_light";
import i_csharp from "./icons/csharp";
import i_css from "./icons/css";
import i_css_map from "./icons/css-map";
import i_cucumber from "./icons/cucumber";
import i_cuda from "./icons/cuda";
import i_cue from "./icons/cue";
import i_cursor from "./icons/cursor";
import i_cursor_light from "./icons/cursor_light";
import i_cypress from "./icons/cypress";
import i_d from "./icons/d";
import i_dart from "./icons/dart";
import i_dart_generated from "./icons/dart_generated";
import i_database from "./icons/database";
import i_deepsource from "./icons/deepsource";
import i_denizenscript from "./icons/denizenscript";
import i_deno from "./icons/deno";
import i_deno_light from "./icons/deno_light";
import i_dependabot from "./icons/dependabot";
import i_dependencies_update from "./icons/dependencies-update";
import i_dhall from "./icons/dhall";
import i_diff from "./icons/diff";
import i_dinophp from "./icons/dinophp";
import i_disc from "./icons/disc";
import i_django from "./icons/django";
import i_dll from "./icons/dll";
import i_docker from "./icons/docker";
import i_doctex_installer from "./icons/doctex-installer";
import i_document from "./icons/document";
import i_dotjs from "./icons/dotjs";
import i_drawio from "./icons/drawio";
import i_drizzle from "./icons/drizzle";
import i_drone from "./icons/drone";
import i_drone_light from "./icons/drone_light";
import i_dtx from "./icons/dtx";
import i_duc from "./icons/duc";
import i_dune from "./icons/dune";
import i_edge from "./icons/edge";
import i_editorconfig from "./icons/editorconfig";
import i_ejs from "./icons/ejs";
import i_elixir from "./icons/elixir";
import i_elm from "./icons/elm";
import i_email from "./icons/email";
import i_ember from "./icons/ember";
import i_epub from "./icons/epub";
import i_erlang from "./icons/erlang";
import i_esbuild from "./icons/esbuild";
import i_eslint from "./icons/eslint";
import i_excalidraw from "./icons/excalidraw";
import i_exe from "./icons/exe";
import i_expo from "./icons/expo";
import i_expo_light from "./icons/expo_light";
import i_fastlane from "./icons/fastlane";
import i_favicon from "./icons/favicon";
import i_figma from "./icons/figma";
import i_file from "./icons/file";
import i_firebase from "./icons/firebase";
import i_flash from "./icons/flash";
import i_flow from "./icons/flow";
import i_folder from "./icons/folder";
import i_folder_admin from "./icons/folder-admin";
import i_folder_admin_open from "./icons/folder-admin-open";
import i_folder_android from "./icons/folder-android";
import i_folder_android_open from "./icons/folder-android-open";
import i_folder_angular from "./icons/folder-angular";
import i_folder_angular_open from "./icons/folder-angular-open";
import i_folder_animation from "./icons/folder-animation";
import i_folder_animation_open from "./icons/folder-animation-open";
import i_folder_ansible from "./icons/folder-ansible";
import i_folder_ansible_open from "./icons/folder-ansible-open";
import i_folder_api from "./icons/folder-api";
import i_folder_api_open from "./icons/folder-api-open";
import i_folder_apollo from "./icons/folder-apollo";
import i_folder_apollo_open from "./icons/folder-apollo-open";
import i_folder_app from "./icons/folder-app";
import i_folder_app_open from "./icons/folder-app-open";
import i_folder_appwrite from "./icons/folder-appwrite";
import i_folder_appwrite_open from "./icons/folder-appwrite-open";
import i_folder_archive from "./icons/folder-archive";
import i_folder_archive_open from "./icons/folder-archive-open";
import i_folder_assembly from "./icons/folder-assembly";
import i_folder_assembly_open from "./icons/folder-assembly-open";
import i_folder_astro from "./icons/folder-astro";
import i_folder_astro_open from "./icons/folder-astro-open";
import i_folder_atom from "./icons/folder-atom";
import i_folder_atom_open from "./icons/folder-atom-open";
import i_folder_attachment from "./icons/folder-attachment";
import i_folder_attachment_open from "./icons/folder-attachment-open";
import i_folder_audio from "./icons/folder-audio";
import i_folder_audio_open from "./icons/folder-audio-open";
import i_folder_aurelia from "./icons/folder-aurelia";
import i_folder_aurelia_open from "./icons/folder-aurelia-open";
import i_folder_aws from "./icons/folder-aws";
import i_folder_aws_open from "./icons/folder-aws-open";
import i_folder_azure_pipelines from "./icons/folder-azure-pipelines";
import i_folder_azure_pipelines_open from "./icons/folder-azure-pipelines-open";
import i_folder_backup from "./icons/folder-backup";
import i_folder_backup_open from "./icons/folder-backup-open";
import i_folder_base from "./icons/folder-base";
import i_folder_base_open from "./icons/folder-base-open";
import i_folder_batch from "./icons/folder-batch";
import i_folder_batch_open from "./icons/folder-batch-open";
import i_folder_benchmark from "./icons/folder-benchmark";
import i_folder_benchmark_open from "./icons/folder-benchmark-open";
import i_folder_bibliography from "./icons/folder-bibliography";
import i_folder_bibliography_open from "./icons/folder-bibliography-open";
import i_folder_bicep from "./icons/folder-bicep";
import i_folder_bicep_open from "./icons/folder-bicep-open";
import i_folder_blender from "./icons/folder-blender";
import i_folder_blender_open from "./icons/folder-blender-open";
import i_folder_bloc from "./icons/folder-bloc";
import i_folder_bloc_open from "./icons/folder-bloc-open";
import i_folder_bluetooth from "./icons/folder-bluetooth";
import i_folder_bluetooth_open from "./icons/folder-bluetooth-open";
import i_folder_bower from "./icons/folder-bower";
import i_folder_bower_open from "./icons/folder-bower-open";
import i_folder_bruno from "./icons/folder-bruno";
import i_folder_bruno_open from "./icons/folder-bruno-open";
import i_folder_buildkite from "./icons/folder-buildkite";
import i_folder_buildkite_open from "./icons/folder-buildkite-open";
import i_folder_cart from "./icons/folder-cart";
import i_folder_cart_open from "./icons/folder-cart-open";
import i_folder_changesets from "./icons/folder-changesets";
import i_folder_changesets_open from "./icons/folder-changesets-open";
import i_folder_ci from "./icons/folder-ci";
import i_folder_ci_open from "./icons/folder-ci-open";
import i_folder_circleci from "./icons/folder-circleci";
import i_folder_circleci_open from "./icons/folder-circleci-open";
import i_folder_class from "./icons/folder-class";
import i_folder_class_open from "./icons/folder-class-open";
import i_folder_claude from "./icons/folder-claude";
import i_folder_claude_open from "./icons/folder-claude-open";
import i_folder_client from "./icons/folder-client";
import i_folder_client_open from "./icons/folder-client-open";
import i_folder_cline from "./icons/folder-cline";
import i_folder_cline_open from "./icons/folder-cline-open";
import i_folder_cloud_functions from "./icons/folder-cloud-functions";
import i_folder_cloud_functions_open from "./icons/folder-cloud-functions-open";
import i_folder_cloudflare from "./icons/folder-cloudflare";
import i_folder_cloudflare_open from "./icons/folder-cloudflare-open";
import i_folder_cluster from "./icons/folder-cluster";
import i_folder_cluster_open from "./icons/folder-cluster-open";
import i_folder_cobol from "./icons/folder-cobol";
import i_folder_cobol_open from "./icons/folder-cobol-open";
import i_folder_command from "./icons/folder-command";
import i_folder_command_open from "./icons/folder-command-open";
import i_folder_components from "./icons/folder-components";
import i_folder_components_open from "./icons/folder-components-open";
import i_folder_config from "./icons/folder-config";
import i_folder_config_open from "./icons/folder-config-open";
import i_folder_connection from "./icons/folder-connection";
import i_folder_connection_open from "./icons/folder-connection-open";
import i_folder_console from "./icons/folder-console";
import i_folder_console_open from "./icons/folder-console-open";
import i_folder_constant from "./icons/folder-constant";
import i_folder_constant_open from "./icons/folder-constant-open";
import i_folder_container from "./icons/folder-container";
import i_folder_container_open from "./icons/folder-container-open";
import i_folder_content from "./icons/folder-content";
import i_folder_content_open from "./icons/folder-content-open";
import i_folder_context from "./icons/folder-context";
import i_folder_context_open from "./icons/folder-context-open";
import i_folder_contract from "./icons/folder-contract";
import i_folder_contract_open from "./icons/folder-contract-open";
import i_folder_controller from "./icons/folder-controller";
import i_folder_controller_open from "./icons/folder-controller-open";
import i_folder_core from "./icons/folder-core";
import i_folder_core_open from "./icons/folder-core-open";
import i_folder_coverage from "./icons/folder-coverage";
import i_folder_coverage_open from "./icons/folder-coverage-open";
import i_folder_css from "./icons/folder-css";
import i_folder_css_open from "./icons/folder-css-open";
import i_folder_cue from "./icons/folder-cue";
import i_folder_cue_open from "./icons/folder-cue-open";
import i_folder_cursor from "./icons/folder-cursor";
import i_folder_cursor_open from "./icons/folder-cursor-open";
import i_folder_cursor_open_light from "./icons/folder-cursor-open_light";
import i_folder_cursor_light from "./icons/folder-cursor_light";
import i_folder_custom from "./icons/folder-custom";
import i_folder_custom_open from "./icons/folder-custom-open";
import i_folder_cypress from "./icons/folder-cypress";
import i_folder_cypress_open from "./icons/folder-cypress-open";
import i_folder_dal from "./icons/folder-dal";
import i_folder_dal_open from "./icons/folder-dal-open";
import i_folder_dart from "./icons/folder-dart";
import i_folder_dart_open from "./icons/folder-dart-open";
import i_folder_database from "./icons/folder-database";
import i_folder_database_open from "./icons/folder-database-open";
import i_folder_debug from "./icons/folder-debug";
import i_folder_debug_open from "./icons/folder-debug-open";
import i_folder_decorators from "./icons/folder-decorators";
import i_folder_decorators_open from "./icons/folder-decorators-open";
import i_folder_delta from "./icons/folder-delta";
import i_folder_delta_open from "./icons/folder-delta-open";
import i_folder_deprecated from "./icons/folder-deprecated";
import i_folder_deprecated_open from "./icons/folder-deprecated-open";
import i_folder_desktop from "./icons/folder-desktop";
import i_folder_desktop_open from "./icons/folder-desktop-open";
import i_folder_development from "./icons/folder-development";
import i_folder_development_open from "./icons/folder-development-open";
import i_folder_directive from "./icons/folder-directive";
import i_folder_directive_open from "./icons/folder-directive-open";
import i_folder_dist from "./icons/folder-dist";
import i_folder_dist_open from "./icons/folder-dist-open";
import i_folder_docker from "./icons/folder-docker";
import i_folder_docker_open from "./icons/folder-docker-open";
import i_folder_docs from "./icons/folder-docs";
import i_folder_docs_open from "./icons/folder-docs-open";
import i_folder_download from "./icons/folder-download";
import i_folder_download_open from "./icons/folder-download-open";
import i_folder_drizzle from "./icons/folder-drizzle";
import i_folder_drizzle_open from "./icons/folder-drizzle-open";
import i_folder_dump from "./icons/folder-dump";
import i_folder_dump_open from "./icons/folder-dump-open";
import i_folder_eas from "./icons/folder-eas";
import i_folder_eas_open from "./icons/folder-eas-open";
import i_folder_element from "./icons/folder-element";
import i_folder_element_open from "./icons/folder-element-open";
import i_folder_enum from "./icons/folder-enum";
import i_folder_enum_open from "./icons/folder-enum-open";
import i_folder_environment from "./icons/folder-environment";
import i_folder_environment_open from "./icons/folder-environment-open";
import i_folder_error from "./icons/folder-error";
import i_folder_error_open from "./icons/folder-error-open";
import i_folder_eslint from "./icons/folder-eslint";
import i_folder_eslint_open from "./icons/folder-eslint-open";
import i_folder_event from "./icons/folder-event";
import i_folder_event_open from "./icons/folder-event-open";
import i_folder_examples from "./icons/folder-examples";
import i_folder_examples_open from "./icons/folder-examples-open";
import i_folder_expo from "./icons/folder-expo";
import i_folder_expo_open from "./icons/folder-expo-open";
import i_folder_export from "./icons/folder-export";
import i_folder_export_open from "./icons/folder-export-open";
import i_folder_fastlane from "./icons/folder-fastlane";
import i_folder_fastlane_open from "./icons/folder-fastlane-open";
import i_folder_favicon from "./icons/folder-favicon";
import i_folder_favicon_open from "./icons/folder-favicon-open";
import i_folder_features from "./icons/folder-features";
import i_folder_features_open from "./icons/folder-features-open";
import i_folder_filter from "./icons/folder-filter";
import i_folder_filter_open from "./icons/folder-filter-open";
import i_folder_firebase from "./icons/folder-firebase";
import i_folder_firebase_open from "./icons/folder-firebase-open";
import i_folder_firestore from "./icons/folder-firestore";
import i_folder_firestore_open from "./icons/folder-firestore-open";
import i_folder_flow from "./icons/folder-flow";
import i_folder_flow_open from "./icons/folder-flow-open";
import i_folder_flutter from "./icons/folder-flutter";
import i_folder_flutter_open from "./icons/folder-flutter-open";
import i_folder_font from "./icons/folder-font";
import i_folder_font_open from "./icons/folder-font-open";
import i_folder_forgejo from "./icons/folder-forgejo";
import i_folder_forgejo_open from "./icons/folder-forgejo-open";
import i_folder_form from "./icons/folder-form";
import i_folder_form_open from "./icons/folder-form-open";
import i_folder_functions from "./icons/folder-functions";
import i_folder_functions_open from "./icons/folder-functions-open";
import i_folder_gamemaker from "./icons/folder-gamemaker";
import i_folder_gamemaker_open from "./icons/folder-gamemaker-open";
import i_folder_gemini_ai from "./icons/folder-gemini-ai";
import i_folder_gemini_ai_open from "./icons/folder-gemini-ai-open";
import i_folder_generator from "./icons/folder-generator";
import i_folder_generator_open from "./icons/folder-generator-open";
import i_folder_gh_workflows from "./icons/folder-gh-workflows";
import i_folder_gh_workflows_open from "./icons/folder-gh-workflows-open";
import i_folder_git from "./icons/folder-git";
import i_folder_git_open from "./icons/folder-git-open";
import i_folder_gitea from "./icons/folder-gitea";
import i_folder_gitea_open from "./icons/folder-gitea-open";
import i_folder_gitea_workflows from "./icons/folder-gitea-workflows";
import i_folder_gitea_workflows_open from "./icons/folder-gitea-workflows-open";
import i_folder_github from "./icons/folder-github";
import i_folder_github_open from "./icons/folder-github-open";
import i_folder_gitlab from "./icons/folder-gitlab";
import i_folder_gitlab_open from "./icons/folder-gitlab-open";
import i_folder_global from "./icons/folder-global";
import i_folder_global_open from "./icons/folder-global-open";
import i_folder_go from "./icons/folder-go";
import i_folder_go_open from "./icons/folder-go-open";
import i_folder_godot from "./icons/folder-godot";
import i_folder_godot_open from "./icons/folder-godot-open";
import i_folder_gradle from "./icons/folder-gradle";
import i_folder_gradle_open from "./icons/folder-gradle-open";
import i_folder_graphql from "./icons/folder-graphql";
import i_folder_graphql_open from "./icons/folder-graphql-open";
import i_folder_guard from "./icons/folder-guard";
import i_folder_guard_open from "./icons/folder-guard-open";
import i_folder_gulp from "./icons/folder-gulp";
import i_folder_gulp_open from "./icons/folder-gulp-open";
import i_folder_helm from "./icons/folder-helm";
import i_folder_helm_open from "./icons/folder-helm-open";
import i_folder_helper from "./icons/folder-helper";
import i_folder_helper_open from "./icons/folder-helper-open";
import i_folder_home from "./icons/folder-home";
import i_folder_home_open from "./icons/folder-home-open";
import i_folder_hook from "./icons/folder-hook";
import i_folder_hook_open from "./icons/folder-hook-open";
import i_folder_husky from "./icons/folder-husky";
import i_folder_husky_open from "./icons/folder-husky-open";
import i_folder_i18n from "./icons/folder-i18n";
import i_folder_i18n_open from "./icons/folder-i18n-open";
import i_folder_images from "./icons/folder-images";
import i_folder_images_open from "./icons/folder-images-open";
import i_folder_import from "./icons/folder-import";
import i_folder_import_open from "./icons/folder-import-open";
import i_folder_include from "./icons/folder-include";
import i_folder_include_open from "./icons/folder-include-open";
import i_folder_input from "./icons/folder-input";
import i_folder_input_open from "./icons/folder-input-open";
import i_folder_instructions from "./icons/folder-instructions";
import i_folder_instructions_open from "./icons/folder-instructions-open";
import i_folder_intellij from "./icons/folder-intellij";
import i_folder_intellij_open from "./icons/folder-intellij-open";
import i_folder_intellij_open_light from "./icons/folder-intellij-open_light";
import i_folder_intellij_light from "./icons/folder-intellij_light";
import i_folder_interceptor from "./icons/folder-interceptor";
import i_folder_interceptor_open from "./icons/folder-interceptor-open";
import i_folder_interface from "./icons/folder-interface";
import i_folder_interface_open from "./icons/folder-interface-open";
import i_folder_ios from "./icons/folder-ios";
import i_folder_ios_open from "./icons/folder-ios-open";
import i_folder_java from "./icons/folder-java";
import i_folder_java_open from "./icons/folder-java-open";
import i_folder_javascript from "./icons/folder-javascript";
import i_folder_javascript_open from "./icons/folder-javascript-open";
import i_folder_jinja from "./icons/folder-jinja";
import i_folder_jinja_open from "./icons/folder-jinja-open";
import i_folder_jinja_open_light from "./icons/folder-jinja-open_light";
import i_folder_jinja_light from "./icons/folder-jinja_light";
import i_folder_job from "./icons/folder-job";
import i_folder_job_open from "./icons/folder-job-open";
import i_folder_json from "./icons/folder-json";
import i_folder_json_open from "./icons/folder-json-open";
import i_folder_jupyter from "./icons/folder-jupyter";
import i_folder_jupyter_open from "./icons/folder-jupyter-open";
import i_folder_keys from "./icons/folder-keys";
import i_folder_keys_open from "./icons/folder-keys-open";
import i_folder_kotlin from "./icons/folder-kotlin";
import i_folder_kotlin_open from "./icons/folder-kotlin-open";
import i_folder_kubernetes from "./icons/folder-kubernetes";
import i_folder_kubernetes_open from "./icons/folder-kubernetes-open";
import i_folder_kusto from "./icons/folder-kusto";
import i_folder_kusto_open from "./icons/folder-kusto-open";
import i_folder_layout from "./icons/folder-layout";
import i_folder_layout_open from "./icons/folder-layout-open";
import i_folder_lefthook from "./icons/folder-lefthook";
import i_folder_lefthook_open from "./icons/folder-lefthook-open";
import i_folder_less from "./icons/folder-less";
import i_folder_less_open from "./icons/folder-less-open";
import i_folder_lib from "./icons/folder-lib";
import i_folder_lib_open from "./icons/folder-lib-open";
import i_folder_license from "./icons/folder-license";
import i_folder_license_open from "./icons/folder-license-open";
import i_folder_link from "./icons/folder-link";
import i_folder_link_open from "./icons/folder-link-open";
import i_folder_linux from "./icons/folder-linux";
import i_folder_linux_open from "./icons/folder-linux-open";
import i_folder_liquibase from "./icons/folder-liquibase";
import i_folder_liquibase_open from "./icons/folder-liquibase-open";
import i_folder_log from "./icons/folder-log";
import i_folder_log_open from "./icons/folder-log-open";
import i_folder_lottie from "./icons/folder-lottie";
import i_folder_lottie_open from "./icons/folder-lottie-open";
import i_folder_lua from "./icons/folder-lua";
import i_folder_lua_open from "./icons/folder-lua-open";
import i_folder_luau from "./icons/folder-luau";
import i_folder_luau_open from "./icons/folder-luau-open";
import i_folder_macos from "./icons/folder-macos";
import i_folder_macos_open from "./icons/folder-macos-open";
import i_folder_mail from "./icons/folder-mail";
import i_folder_mail_open from "./icons/folder-mail-open";
import i_folder_mappings from "./icons/folder-mappings";
import i_folder_mappings_open from "./icons/folder-mappings-open";
import i_folder_markdown from "./icons/folder-markdown";
import i_folder_markdown_open from "./icons/folder-markdown-open";
import i_folder_mercurial from "./icons/folder-mercurial";
import i_folder_mercurial_open from "./icons/folder-mercurial-open";
import i_folder_messages from "./icons/folder-messages";
import i_folder_messages_open from "./icons/folder-messages-open";
import i_folder_meta from "./icons/folder-meta";
import i_folder_meta_open from "./icons/folder-meta-open";
import i_folder_metro from "./icons/folder-metro";
import i_folder_metro_open from "./icons/folder-metro-open";
import i_folder_middleware from "./icons/folder-middleware";
import i_folder_middleware_open from "./icons/folder-middleware-open";
import i_folder_migrations from "./icons/folder-migrations";
import i_folder_migrations_open from "./icons/folder-migrations-open";
import i_folder_mjml from "./icons/folder-mjml";
import i_folder_mjml_open from "./icons/folder-mjml-open";
import i_folder_mobile from "./icons/folder-mobile";
import i_folder_mobile_open from "./icons/folder-mobile-open";
import i_folder_mock from "./icons/folder-mock";
import i_folder_mock_open from "./icons/folder-mock-open";
import i_folder_mojo from "./icons/folder-mojo";
import i_folder_mojo_open from "./icons/folder-mojo-open";
import i_folder_molecule from "./icons/folder-molecule";
import i_folder_molecule_open from "./icons/folder-molecule-open";
import i_folder_moon from "./icons/folder-moon";
import i_folder_moon_open from "./icons/folder-moon-open";
import i_folder_netlify from "./icons/folder-netlify";
import i_folder_netlify_open from "./icons/folder-netlify-open";
import i_folder_next from "./icons/folder-next";
import i_folder_next_open from "./icons/folder-next-open";
import i_folder_nginx from "./icons/folder-nginx";
import i_folder_nginx_open from "./icons/folder-nginx-open";
import i_folder_node from "./icons/folder-node";
import i_folder_node_open from "./icons/folder-node-open";
import i_folder_nuxt from "./icons/folder-nuxt";
import i_folder_nuxt_open from "./icons/folder-nuxt-open";
import i_folder_obsidian from "./icons/folder-obsidian";
import i_folder_obsidian_open from "./icons/folder-obsidian-open";
import i_folder_open from "./icons/folder-open";
import i_folder_opencode from "./icons/folder-opencode";
import i_folder_opencode_open from "./icons/folder-opencode-open";
import i_folder_organism from "./icons/folder-organism";
import i_folder_organism_open from "./icons/folder-organism-open";
import i_folder_other from "./icons/folder-other";
import i_folder_other_open from "./icons/folder-other-open";
import i_folder_packages from "./icons/folder-packages";
import i_folder_packages_open from "./icons/folder-packages-open";
import i_folder_pdf from "./icons/folder-pdf";
import i_folder_pdf_open from "./icons/folder-pdf-open";
import i_folder_pdm from "./icons/folder-pdm";
import i_folder_pdm_open from "./icons/folder-pdm-open";
import i_folder_php from "./icons/folder-php";
import i_folder_php_open from "./icons/folder-php-open";
import i_folder_phpmailer from "./icons/folder-phpmailer";
import i_folder_phpmailer_open from "./icons/folder-phpmailer-open";
import i_folder_pipe from "./icons/folder-pipe";
import i_folder_pipe_open from "./icons/folder-pipe-open";
import i_folder_plastic from "./icons/folder-plastic";
import i_folder_plastic_open from "./icons/folder-plastic-open";
import i_folder_plugin from "./icons/folder-plugin";
import i_folder_plugin_open from "./icons/folder-plugin-open";
import i_folder_policy from "./icons/folder-policy";
import i_folder_policy_open from "./icons/folder-policy-open";
import i_folder_postman from "./icons/folder-postman";
import i_folder_postman_open from "./icons/folder-postman-open";
import i_folder_powershell from "./icons/folder-powershell";
import i_folder_powershell_open from "./icons/folder-powershell-open";
import i_folder_prisma from "./icons/folder-prisma";
import i_folder_prisma_open from "./icons/folder-prisma-open";
import i_folder_private from "./icons/folder-private";
import i_folder_private_open from "./icons/folder-private-open";
import i_folder_project from "./icons/folder-project";
import i_folder_project_open from "./icons/folder-project-open";
import i_folder_prompts from "./icons/folder-prompts";
import i_folder_prompts_open from "./icons/folder-prompts-open";
import i_folder_proto from "./icons/folder-proto";
import i_folder_proto_open from "./icons/folder-proto-open";
import i_folder_public from "./icons/folder-public";
import i_folder_public_open from "./icons/folder-public-open";
import i_folder_python from "./icons/folder-python";
import i_folder_python_open from "./icons/folder-python-open";
import i_folder_pytorch from "./icons/folder-pytorch";
import i_folder_pytorch_open from "./icons/folder-pytorch-open";
import i_folder_quasar from "./icons/folder-quasar";
import i_folder_quasar_open from "./icons/folder-quasar-open";
import i_folder_queue from "./icons/folder-queue";
import i_folder_queue_open from "./icons/folder-queue-open";
import i_folder_r from "./icons/folder-r";
import i_folder_r_open from "./icons/folder-r-open";
import i_folder_redis from "./icons/folder-redis";
import i_folder_redis_open from "./icons/folder-redis-open";
import i_folder_repository from "./icons/folder-repository";
import i_folder_repository_open from "./icons/folder-repository-open";
import i_folder_resolver from "./icons/folder-resolver";
import i_folder_resolver_open from "./icons/folder-resolver-open";
import i_folder_resource from "./icons/folder-resource";
import i_folder_resource_open from "./icons/folder-resource-open";
import i_folder_review from "./icons/folder-review";
import i_folder_review_open from "./icons/folder-review-open";
import i_folder_robot from "./icons/folder-robot";
import i_folder_robot_open from "./icons/folder-robot-open";
import i_folder_routes from "./icons/folder-routes";
import i_folder_routes_open from "./icons/folder-routes-open";
import i_folder_rules from "./icons/folder-rules";
import i_folder_rules_open from "./icons/folder-rules-open";
import i_folder_rust from "./icons/folder-rust";
import i_folder_rust_open from "./icons/folder-rust-open";
import i_folder_salt from "./icons/folder-salt";
import i_folder_salt_open from "./icons/folder-salt-open";
import i_folder_sandbox from "./icons/folder-sandbox";
import i_folder_sandbox_open from "./icons/folder-sandbox-open";
import i_folder_sass from "./icons/folder-sass";
import i_folder_sass_open from "./icons/folder-sass-open";
import i_folder_scala from "./icons/folder-scala";
import i_folder_scala_open from "./icons/folder-scala-open";
import i_folder_scons from "./icons/folder-scons";
import i_folder_scons_open from "./icons/folder-scons-open";
import i_folder_scrap from "./icons/folder-scrap";
import i_folder_scrap_open from "./icons/folder-scrap-open";
import i_folder_scripts from "./icons/folder-scripts";
import i_folder_scripts_open from "./icons/folder-scripts-open";
import i_folder_secure from "./icons/folder-secure";
import i_folder_secure_open from "./icons/folder-secure-open";
import i_folder_seeders from "./icons/folder-seeders";
import i_folder_seeders_open from "./icons/folder-seeders-open";
import i_folder_server from "./icons/folder-server";
import i_folder_server_open from "./icons/folder-server-open";
import i_folder_serverless from "./icons/folder-serverless";
import i_folder_serverless_open from "./icons/folder-serverless-open";
import i_folder_shader from "./icons/folder-shader";
import i_folder_shader_open from "./icons/folder-shader-open";
import i_folder_shared from "./icons/folder-shared";
import i_folder_shared_open from "./icons/folder-shared-open";
import i_folder_simulations from "./icons/folder-simulations";
import i_folder_simulations_open from "./icons/folder-simulations-open";
import i_folder_skills from "./icons/folder-skills";
import i_folder_skills_open from "./icons/folder-skills-open";
import i_folder_snapcraft from "./icons/folder-snapcraft";
import i_folder_snapcraft_open from "./icons/folder-snapcraft-open";
import i_folder_snippet from "./icons/folder-snippet";
import i_folder_snippet_open from "./icons/folder-snippet-open";
import i_folder_src from "./icons/folder-src";
import i_folder_src_open from "./icons/folder-src-open";
import i_folder_src_tauri from "./icons/folder-src-tauri";
import i_folder_src_tauri_open from "./icons/folder-src-tauri-open";
import i_folder_stack from "./icons/folder-stack";
import i_folder_stack_open from "./icons/folder-stack-open";
import i_folder_stencil from "./icons/folder-stencil";
import i_folder_stencil_open from "./icons/folder-stencil-open";
import i_folder_store from "./icons/folder-store";
import i_folder_store_open from "./icons/folder-store-open";
import i_folder_storybook from "./icons/folder-storybook";
import i_folder_storybook_open from "./icons/folder-storybook-open";
import i_folder_stylus from "./icons/folder-stylus";
import i_folder_stylus_open from "./icons/folder-stylus-open";
import i_folder_sublime from "./icons/folder-sublime";
import i_folder_sublime_open from "./icons/folder-sublime-open";
import i_folder_supabase from "./icons/folder-supabase";
import i_folder_supabase_open from "./icons/folder-supabase-open";
import i_folder_svelte from "./icons/folder-svelte";
import i_folder_svelte_open from "./icons/folder-svelte-open";
import i_folder_svg from "./icons/folder-svg";
import i_folder_svg_open from "./icons/folder-svg-open";
import i_folder_swift from "./icons/folder-swift";
import i_folder_swift_open from "./icons/folder-swift-open";
import i_folder_syntax from "./icons/folder-syntax";
import i_folder_syntax_open from "./icons/folder-syntax-open";
import i_folder_target from "./icons/folder-target";
import i_folder_target_open from "./icons/folder-target-open";
import i_folder_taskfile from "./icons/folder-taskfile";
import i_folder_taskfile_open from "./icons/folder-taskfile-open";
import i_folder_tasks from "./icons/folder-tasks";
import i_folder_tasks_open from "./icons/folder-tasks-open";
import i_folder_television from "./icons/folder-television";
import i_folder_television_open from "./icons/folder-television-open";
import i_folder_temp from "./icons/folder-temp";
import i_folder_temp_open from "./icons/folder-temp-open";
import i_folder_template from "./icons/folder-template";
import i_folder_template_open from "./icons/folder-template-open";
import i_folder_terraform from "./icons/folder-terraform";
import i_folder_terraform_open from "./icons/folder-terraform-open";
import i_folder_test from "./icons/folder-test";
import i_folder_test_open from "./icons/folder-test-open";
import i_folder_theme from "./icons/folder-theme";
import i_folder_theme_open from "./icons/folder-theme-open";
import i_folder_toc from "./icons/folder-toc";
import i_folder_toc_open from "./icons/folder-toc-open";
import i_folder_tools from "./icons/folder-tools";
import i_folder_tools_open from "./icons/folder-tools-open";
import i_folder_trash from "./icons/folder-trash";
import i_folder_trash_open from "./icons/folder-trash-open";
import i_folder_trigger from "./icons/folder-trigger";
import i_folder_trigger_open from "./icons/folder-trigger-open";
import i_folder_turborepo from "./icons/folder-turborepo";
import i_folder_turborepo_open from "./icons/folder-turborepo-open";
import i_folder_typescript from "./icons/folder-typescript";
import i_folder_typescript_open from "./icons/folder-typescript-open";
import i_folder_ui from "./icons/folder-ui";
import i_folder_ui_open from "./icons/folder-ui-open";
import i_folder_unity from "./icons/folder-unity";
import i_folder_unity_open from "./icons/folder-unity-open";
import i_folder_update from "./icons/folder-update";
import i_folder_update_open from "./icons/folder-update-open";
import i_folder_upload from "./icons/folder-upload";
import i_folder_upload_open from "./icons/folder-upload-open";
import i_folder_utils from "./icons/folder-utils";
import i_folder_utils_open from "./icons/folder-utils-open";
import i_folder_vercel from "./icons/folder-vercel";
import i_folder_vercel_open from "./icons/folder-vercel-open";
import i_folder_verdaccio from "./icons/folder-verdaccio";
import i_folder_verdaccio_open from "./icons/folder-verdaccio-open";
import i_folder_video from "./icons/folder-video";
import i_folder_video_open from "./icons/folder-video-open";
import i_folder_views from "./icons/folder-views";
import i_folder_views_open from "./icons/folder-views-open";
import i_folder_vm from "./icons/folder-vm";
import i_folder_vm_open from "./icons/folder-vm-open";
import i_folder_vscode from "./icons/folder-vscode";
import i_folder_vscode_open from "./icons/folder-vscode-open";
import i_folder_vue from "./icons/folder-vue";
import i_folder_vue_open from "./icons/folder-vue-open";
import i_folder_vuepress from "./icons/folder-vuepress";
import i_folder_vuepress_open from "./icons/folder-vuepress-open";
import i_folder_wakatime from "./icons/folder-wakatime";
import i_folder_wakatime_open from "./icons/folder-wakatime-open";
import i_folder_webpack from "./icons/folder-webpack";
import i_folder_webpack_open from "./icons/folder-webpack-open";
import i_folder_windows from "./icons/folder-windows";
import i_folder_windows_open from "./icons/folder-windows-open";
import i_folder_wordpress from "./icons/folder-wordpress";
import i_folder_wordpress_open from "./icons/folder-wordpress-open";
import i_folder_yarn from "./icons/folder-yarn";
import i_folder_yarn_open from "./icons/folder-yarn-open";
import i_folder_zeabur from "./icons/folder-zeabur";
import i_folder_zeabur_open from "./icons/folder-zeabur-open";
import i_folder_zed from "./icons/folder-zed";
import i_folder_zed_open from "./icons/folder-zed-open";
import i_font from "./icons/font";
import i_forth from "./icons/forth";
import i_fortran from "./icons/fortran";
import i_foxpro from "./icons/foxpro";
import i_freemarker from "./icons/freemarker";
import i_fsharp from "./icons/fsharp";
import i_fusebox from "./icons/fusebox";
import i_gamemaker from "./icons/gamemaker";
import i_garden from "./icons/garden";
import i_gatsby from "./icons/gatsby";
import i_gcp from "./icons/gcp";
import i_gemfile from "./icons/gemfile";
import i_gemini from "./icons/gemini";
import i_gemini_ai from "./icons/gemini-ai";
import i_git from "./icons/git";
import i_github_sponsors from "./icons/github-sponsors";
import i_gitlab from "./icons/gitlab";
import i_gitpod from "./icons/gitpod";
import i_gleam from "./icons/gleam";
import i_gnuplot from "./icons/gnuplot";
import i_go from "./icons/go";
import i_go_mod from "./icons/go-mod";
import i_godot from "./icons/godot";
import i_godot_assets from "./icons/godot-assets";
import i_google from "./icons/google";
import i_gradle from "./icons/gradle";
import i_grafana_alloy from "./icons/grafana-alloy";
import i_grain from "./icons/grain";
import i_graphcool from "./icons/graphcool";
import i_graphql from "./icons/graphql";
import i_gridsome from "./icons/gridsome";
import i_groovy from "./icons/groovy";
import i_grunt from "./icons/grunt";
import i_gulp from "./icons/gulp";
import i_h from "./icons/h";
import i_hack from "./icons/hack";
import i_hadolint from "./icons/hadolint";
import i_haml from "./icons/haml";
import i_handlebars from "./icons/handlebars";
import i_happo from "./icons/happo";
import i_hardhat from "./icons/hardhat";
import i_harmonix from "./icons/harmonix";
import i_haskell from "./icons/haskell";
import i_haxe from "./icons/haxe";
import i_hcl from "./icons/hcl";
import i_hcl_light from "./icons/hcl_light";
import i_helm from "./icons/helm";
import i_heroku from "./icons/heroku";
import i_hex from "./icons/hex";
import i_hip from "./icons/hip";
import i_histoire from "./icons/histoire";
import i_hjson from "./icons/hjson";
import i_horusec from "./icons/horusec";
import i_hosts from "./icons/hosts";
import i_hosts_light from "./icons/hosts_light";
import i_hpp from "./icons/hpp";
import i_html from "./icons/html";
import i_http from "./icons/http";
import i_huff from "./icons/huff";
import i_huff_light from "./icons/huff_light";
import i_hurl from "./icons/hurl";
import i_husky from "./icons/husky";
import i_i18n from "./icons/i18n";
import i_idris from "./icons/idris";
import i_ifanr_cloud from "./icons/ifanr-cloud";
import i_image from "./icons/image";
import i_imba from "./icons/imba";
import i_installation from "./icons/installation";
import i_instructions from "./icons/instructions";
import i_ionic from "./icons/ionic";
import i_istanbul from "./icons/istanbul";
import i_jar from "./icons/jar";
import i_java from "./icons/java";
import i_javaclass from "./icons/javaclass";
import i_javascript from "./icons/javascript";
import i_javascript_map from "./icons/javascript-map";
import i_jenkins from "./icons/jenkins";
import i_jest from "./icons/jest";
import i_jinja from "./icons/jinja";
import i_jinja_light from "./icons/jinja_light";
import i_jsconfig from "./icons/jsconfig";
import i_json from "./icons/json";
import i_json_schema from "./icons/json_schema";
import i_jsr from "./icons/jsr";
import i_jsr_light from "./icons/jsr_light";
import i_julia from "./icons/julia";
import i_jupyter from "./icons/jupyter";
import i_just from "./icons/just";
import i_karma from "./icons/karma";
import i_kcl from "./icons/kcl";
import i_key from "./icons/key";
import i_keystatic from "./icons/keystatic";
import i_kivy from "./icons/kivy";
import i_kl from "./icons/kl";
import i_knip from "./icons/knip";
import i_kotlin from "./icons/kotlin";
import i_kubernetes from "./icons/kubernetes";
import i_kusto from "./icons/kusto";
import i_label from "./icons/label";
import i_laravel from "./icons/laravel";
import i_latexmk from "./icons/latexmk";
import i_lbx from "./icons/lbx";
import i_lean from "./icons/lean";
import i_lefthook from "./icons/lefthook";
import i_lerna from "./icons/lerna";
import i_less from "./icons/less";
import i_liara from "./icons/liara";
import i_lib from "./icons/lib";
import i_license from "./icons/license";
import i_lighthouse from "./icons/lighthouse";
import i_lilypond from "./icons/lilypond";
import i_lintstaged from "./icons/lintstaged";
import i_liquid from "./icons/liquid";
import i_lisp from "./icons/lisp";
import i_livescript from "./icons/livescript";
import i_lock from "./icons/lock";
import i_log from "./icons/log";
import i_lolcode from "./icons/lolcode";
import i_lottie from "./icons/lottie";
import i_lua from "./icons/lua";
import i_luau from "./icons/luau";
import i_lynx from "./icons/lynx";
import i_lyric from "./icons/lyric";
import i_macaulay2 from "./icons/macaulay2";
import i_makefile from "./icons/makefile";
import i_markdoc from "./icons/markdoc";
import i_markdoc_config from "./icons/markdoc-config";
import i_markdown from "./icons/markdown";
import i_markdownlint from "./icons/markdownlint";
import i_markojs from "./icons/markojs";
import i_mathematica from "./icons/mathematica";
import i_maven from "./icons/maven";
import i_mdsvex from "./icons/mdsvex";
import i_mdx from "./icons/mdx";
import i_mercurial from "./icons/mercurial";
import i_merlin from "./icons/merlin";
import i_mermaid from "./icons/mermaid";
import i_meson from "./icons/meson";
import i_metro from "./icons/metro";
import i_minecraft from "./icons/minecraft";
import i_minecraft_fabric from "./icons/minecraft-fabric";
import i_mint from "./icons/mint";
import i_mist from "./icons/mist";
import i_mjml from "./icons/mjml";
import i_mocha from "./icons/mocha";
import i_modernizr from "./icons/modernizr";
import i_mojo from "./icons/mojo";
import i_moon from "./icons/moon";
import i_moonscript from "./icons/moonscript";
import i_mrpack from "./icons/mrpack";
import i_mxml from "./icons/mxml";
import i_nano_staged from "./icons/nano-staged";
import i_nano_staged_light from "./icons/nano-staged_light";
import i_ndst from "./icons/ndst";
import i_nest from "./icons/nest";
import i_netlify from "./icons/netlify";
import i_netlify_light from "./icons/netlify_light";
import i_next from "./icons/next";
import i_next_light from "./icons/next_light";
import i_nextflow from "./icons/nextflow";
import i_nginx from "./icons/nginx";
import i_nim from "./icons/nim";
import i_nix from "./icons/nix";
import i_nodejs from "./icons/nodejs";
import i_nodemon from "./icons/nodemon";
import i_npm from "./icons/npm";
import i_nuget from "./icons/nuget";
import i_nunjucks from "./icons/nunjucks";
import i_nuxt from "./icons/nuxt";
import i_nx from "./icons/nx";
import i_objective_c from "./icons/objective-c";
import i_objective_cpp from "./icons/objective-cpp";
import i_ocaml from "./icons/ocaml";
import i_odin from "./icons/odin";
import i_onnx from "./icons/onnx";
import i_opa from "./icons/opa";
import i_opam from "./icons/opam";
import i_openapi from "./icons/openapi";
import i_openapi_light from "./icons/openapi_light";
import i_opencode from "./icons/opencode";
import i_opencode_light from "./icons/opencode_light";
import i_opentofu from "./icons/opentofu";
import i_opentofu_light from "./icons/opentofu_light";
import i_otne from "./icons/otne";
import i_oxc from "./icons/oxc";
import i_packship from "./icons/packship";
import i_palette from "./icons/palette";
import i_panda from "./icons/panda";
import i_parcel from "./icons/parcel";
import i_pascal from "./icons/pascal";
import i_pawn from "./icons/pawn";
import i_payload from "./icons/payload";
import i_payload_light from "./icons/payload_light";
import i_pdf from "./icons/pdf";
import i_pdm from "./icons/pdm";
import i_peg from "./icons/peg";
import i_percy from "./icons/percy";
import i_perl from "./icons/perl";
import i_php from "./icons/php";
import i_php_cs_fixer from "./icons/php-cs-fixer";
import i_phpstan from "./icons/phpstan";
import i_phpunit from "./icons/phpunit";
import i_pinejs from "./icons/pinejs";
import i_pipeline from "./icons/pipeline";
import i_pkl from "./icons/pkl";
import i_plastic from "./icons/plastic";
import i_playwright from "./icons/playwright";
import i_plop from "./icons/plop";
import i_pm2_ecosystem from "./icons/pm2-ecosystem";
import i_pnpm from "./icons/pnpm";
import i_pnpm_light from "./icons/pnpm_light";
import i_poetry from "./icons/poetry";
import i_postcss from "./icons/postcss";
import i_posthtml from "./icons/posthtml";
import i_powerpoint from "./icons/powerpoint";
import i_powershell from "./icons/powershell";
import i_pre_commit from "./icons/pre-commit";
import i_prettier from "./icons/prettier";
import i_prisma from "./icons/prisma";
import i_processing from "./icons/processing";
import i_prolog from "./icons/prolog";
import i_prompt from "./icons/prompt";
import i_proto from "./icons/proto";
import i_protractor from "./icons/protractor";
import i_pug from "./icons/pug";
import i_puppet from "./icons/puppet";
import i_puppeteer from "./icons/puppeteer";
import i_purescript from "./icons/purescript";
import i_python from "./icons/python";
import i_python_misc from "./icons/python-misc";
import i_pytorch from "./icons/pytorch";
import i_qsharp from "./icons/qsharp";
import i_quarto from "./icons/quarto";
import i_quasar from "./icons/quasar";
import i_quokka from "./icons/quokka";
import i_r from "./icons/r";
import i_racket from "./icons/racket";
import i_raml from "./icons/raml";
import i_razor from "./icons/razor";
import i_rbxmk from "./icons/rbxmk";
import i_rc from "./icons/rc";
import i_react from "./icons/react";
import i_react_ts from "./icons/react_ts";
import i_readme from "./icons/readme";
import i_reason from "./icons/reason";
import i_red from "./icons/red";
import i_regedit from "./icons/regedit";
import i_remark from "./icons/remark";
import i_remix from "./icons/remix";
import i_remix_light from "./icons/remix_light";
import i_renovate from "./icons/renovate";
import i_replit from "./icons/replit";
import i_rescript from "./icons/rescript";
import i_rescript_interface from "./icons/rescript-interface";
import i_restql from "./icons/restql";
import i_riot from "./icons/riot";
import i_roadmap from "./icons/roadmap";
import i_roblox from "./icons/roblox";
import i_robot from "./icons/robot";
import i_robots from "./icons/robots";
import i_rocket from "./icons/rocket";
import i_rolldown from "./icons/rolldown";
import i_rollup from "./icons/rollup";
import i_rome from "./icons/rome";
import i_routing from "./icons/routing";
import i_rspec from "./icons/rspec";
import i_rstack from "./icons/rstack";
import i_rubocop from "./icons/rubocop";
import i_rubocop_light from "./icons/rubocop_light";
import i_ruby from "./icons/ruby";
import i_ruff from "./icons/ruff";
import i_rust from "./icons/rust";
import i_safetensors from "./icons/safetensors";
import i_salt from "./icons/salt";
import i_san from "./icons/san";
import i_sas from "./icons/sas";
import i_sass from "./icons/sass";
import i_sbt from "./icons/sbt";
import i_scala from "./icons/scala";
import i_scheme from "./icons/scheme";
import i_scons from "./icons/scons";
import i_scons_light from "./icons/scons_light";
import i_screwdriver from "./icons/screwdriver";
import i_search from "./icons/search";
import i_semantic_release from "./icons/semantic-release";
import i_semantic_release_light from "./icons/semantic-release_light";
import i_semgrep from "./icons/semgrep";
import i_sentry from "./icons/sentry";
import i_sequelize from "./icons/sequelize";
import i_serverless from "./icons/serverless";
import i_settings from "./icons/settings";
import i_shader from "./icons/shader";
import i_shellcheck from "./icons/shellcheck";
import i_shellcheck_light from "./icons/shellcheck_light";
import i_simulink from "./icons/simulink";
import i_siyuan from "./icons/siyuan";
import i_sketch from "./icons/sketch";
import i_skill from "./icons/skill";
import i_slim from "./icons/slim";
import i_slint from "./icons/slint";
import i_slug from "./icons/slug";
import i_smarty from "./icons/smarty";
import i_sml from "./icons/sml";
import i_snakemake from "./icons/snakemake";
import i_snapcraft from "./icons/snapcraft";
import i_snowpack from "./icons/snowpack";
import i_snowpack_light from "./icons/snowpack_light";
import i_snyk from "./icons/snyk";
import i_solidity from "./icons/solidity";
import i_sonarcloud from "./icons/sonarcloud";
import i_spwn from "./icons/spwn";
import i_stackblitz from "./icons/stackblitz";
import i_stan from "./icons/stan";
import i_steadybit from "./icons/steadybit";
import i_stencil from "./icons/stencil";
import i_stitches from "./icons/stitches";
import i_stitches_light from "./icons/stitches_light";
import i_storybook from "./icons/storybook";
import i_stryker from "./icons/stryker";
import i_sty from "./icons/sty";
import i_stylable from "./icons/stylable";
import i_stylelint from "./icons/stylelint";
import i_stylelint_light from "./icons/stylelint_light";
import i_stylus from "./icons/stylus";
import i_sublime from "./icons/sublime";
import i_subtitles from "./icons/subtitles";
import i_supabase from "./icons/supabase";
import i_svelte from "./icons/svelte";
import i_svelte_js from "./icons/svelte_js";
import i_svelte_ts from "./icons/svelte_ts";
import i_svg from "./icons/svg";
import i_svgo from "./icons/svgo";
import i_svgr from "./icons/svgr";
import i_swagger from "./icons/swagger";
import i_sway from "./icons/sway";
import i_swc from "./icons/swc";
import i_swift from "./icons/swift";
import i_syncpack from "./icons/syncpack";
import i_table from "./icons/table";
import i_tailwindcss from "./icons/tailwindcss";
import i_tape from "./icons/tape";
import i_taskfile from "./icons/taskfile";
import i_tauri from "./icons/tauri";
import i_taze from "./icons/taze";
import i_tcl from "./icons/tcl";
import i_teal from "./icons/teal";
import i_templ from "./icons/templ";
import i_template from "./icons/template";
import i_terraform from "./icons/terraform";
import i_test_js from "./icons/test-js";
import i_test_jsx from "./icons/test-jsx";
import i_test_ts from "./icons/test-ts";
import i_tex from "./icons/tex";
import i_textlint from "./icons/textlint";
import i_tilt from "./icons/tilt";
import i_tldraw from "./icons/tldraw";
import i_tldraw_light from "./icons/tldraw_light";
import i_tobi from "./icons/tobi";
import i_tobimake from "./icons/tobimake";
import i_toc from "./icons/toc";
import i_todo from "./icons/todo";
import i_toml from "./icons/toml";
import i_toml_light from "./icons/toml_light";
import i_toon from "./icons/toon";
import i_travis from "./icons/travis";
import i_tree from "./icons/tree";
import i_trigger from "./icons/trigger";
import i_tsconfig from "./icons/tsconfig";
import i_tsdoc from "./icons/tsdoc";
import i_tsdown from "./icons/tsdown";
import i_tsil from "./icons/tsil";
import i_tune from "./icons/tune";
import i_turborepo from "./icons/turborepo";
import i_turborepo_light from "./icons/turborepo_light";
import i_twig from "./icons/twig";
import i_twine from "./icons/twine";
import i_typedoc from "./icons/typedoc";
import i_typescript from "./icons/typescript";
import i_typescript_def from "./icons/typescript-def";
import i_typst from "./icons/typst";
import i_uiua from "./icons/uiua";
import i_umi from "./icons/umi";
import i_uml from "./icons/uml";
import i_uml_light from "./icons/uml_light";
import i_unity from "./icons/unity";
import i_unlicense from "./icons/unlicense";
import i_unocss from "./icons/unocss";
import i_url from "./icons/url";
import i_uv from "./icons/uv";
import i_vagrant from "./icons/vagrant";
import i_vala from "./icons/vala";
import i_vanilla_extract from "./icons/vanilla-extract";
import i_varnish from "./icons/varnish";
import i_vedic from "./icons/vedic";
import i_velite from "./icons/velite";
import i_velocity from "./icons/velocity";
import i_vercel from "./icons/vercel";
import i_vercel_light from "./icons/vercel_light";
import i_verdaccio from "./icons/verdaccio";
import i_verified from "./icons/verified";
import i_verilog from "./icons/verilog";
import i_verse from "./icons/verse";
import i_verse_light from "./icons/verse_light";
import i_vfl from "./icons/vfl";
import i_video from "./icons/video";
import i_vim from "./icons/vim";
import i_virtual from "./icons/virtual";
import i_visualstudio from "./icons/visualstudio";
import i_vite from "./icons/vite";
import i_vitest from "./icons/vitest";
import i_vlang from "./icons/vlang";
import i_vscode from "./icons/vscode";
import i_vue from "./icons/vue";
import i_vue_config from "./icons/vue-config";
import i_wakatime from "./icons/wakatime";
import i_wakatime_light from "./icons/wakatime_light";
import i_wallaby from "./icons/wallaby";
import i_wally from "./icons/wally";
import i_warp from "./icons/warp";
import i_warp_light from "./icons/warp_light";
import i_watchman from "./icons/watchman";
import i_webassembly from "./icons/webassembly";
import i_webhint from "./icons/webhint";
import i_webpack from "./icons/webpack";
import i_wepy from "./icons/wepy";
import i_werf from "./icons/werf";
import i_windicss from "./icons/windicss";
import i_wolframlanguage from "./icons/wolframlanguage";
import i_word from "./icons/word";
import i_wrangler from "./icons/wrangler";
import i_wxt from "./icons/wxt";
import i_xaml from "./icons/xaml";
import i_xmake from "./icons/xmake";
import i_xml from "./icons/xml";
import i_yaml from "./icons/yaml";
import i_yang from "./icons/yang";
import i_yarn from "./icons/yarn";
import i_zeabur from "./icons/zeabur";
import i_zeabur_light from "./icons/zeabur_light";
import i_zig from "./icons/zig";
import i_zip from "./icons/zip";
import i_zizmor from "./icons/zizmor";

export const fullFileIcons: FileIconSet = {
  map: fullFileIconMap,
  icons: {
    "3d": i_3d,
    "abap": i_abap,
    "abc": i_abc,
    "actionscript": i_actionscript,
    "ada": i_ada,
    "adobe-illustrator": i_adobe_illustrator,
    "adobe-illustrator_light": i_adobe_illustrator_light,
    "adobe-photoshop": i_adobe_photoshop,
    "adobe-photoshop_light": i_adobe_photoshop_light,
    "adobe-swc": i_adobe_swc,
    "adonis": i_adonis,
    "advpl": i_advpl,
    "advpl-include": i_advpl_include,
    "advpl-ptm": i_advpl_ptm,
    "advpl-tlpp": i_advpl_tlpp,
    "agent": i_agent,
    "amplify": i_amplify,
    "android": i_android,
    "angular": i_angular,
    "angular-component": i_angular_component,
    "angular-directive": i_angular_directive,
    "angular-guard": i_angular_guard,
    "angular-interceptor": i_angular_interceptor,
    "angular-pipe": i_angular_pipe,
    "angular-resolver": i_angular_resolver,
    "angular-service": i_angular_service,
    "antlr": i_antlr,
    "apiblueprint": i_apiblueprint,
    "apollo": i_apollo,
    "applescript": i_applescript,
    "apps-script": i_apps_script,
    "appveyor": i_appveyor,
    "appwrite": i_appwrite,
    "architecture": i_architecture,
    "arduino": i_arduino,
    "asciidoc": i_asciidoc,
    "assembly": i_assembly,
    "astro": i_astro,
    "astro-config": i_astro_config,
    "astyle": i_astyle,
    "audio": i_audio,
    "aurelia": i_aurelia,
    "authors": i_authors,
    "auto": i_auto,
    "auto_light": i_auto_light,
    "autohotkey": i_autohotkey,
    "autoit": i_autoit,
    "azure": i_azure,
    "azure-pipelines": i_azure_pipelines,
    "babel": i_babel,
    "ballerina": i_ballerina,
    "bashly": i_bashly,
    "bashly-settings": i_bashly_settings,
    "bashly-settings_light": i_bashly_settings_light,
    "bashly-strings": i_bashly_strings,
    "bashly-strings_light": i_bashly_strings_light,
    "bazel": i_bazel,
    "bbx": i_bbx,
    "beancount": i_beancount,
    "bench-js": i_bench_js,
    "bench-jsx": i_bench_jsx,
    "bench-ts": i_bench_ts,
    "bibliography": i_bibliography,
    "bibtex-style": i_bibtex_style,
    "bicep": i_bicep,
    "biome": i_biome,
    "bitbucket": i_bitbucket,
    "bithound": i_bithound,
    "blender": i_blender,
    "blink": i_blink,
    "blink_light": i_blink_light,
    "blitz": i_blitz,
    "bower": i_bower,
    "brainfuck": i_brainfuck,
    "browserlist": i_browserlist,
    "browserlist_light": i_browserlist_light,
    "bruno": i_bruno,
    "buck": i_buck,
    "bucklescript": i_bucklescript,
    "buildkite": i_buildkite,
    "bun": i_bun,
    "bun_light": i_bun_light,
    "c": i_c,
    "c3": i_c3,
    "cabal": i_cabal,
    "caddy": i_caddy,
    "cadence": i_cadence,
    "cairo": i_cairo,
    "cake": i_cake,
    "capacitor": i_capacitor,
    "capnp": i_capnp,
    "cbx": i_cbx,
    "cds": i_cds,
    "certificate": i_certificate,
    "changelog": i_changelog,
    "chess": i_chess,
    "chess_light": i_chess_light,
    "chromatic": i_chromatic,
    "chrome": i_chrome,
    "circleci": i_circleci,
    "circleci_light": i_circleci_light,
    "citation": i_citation,
    "clangd": i_clangd,
    "claude": i_claude,
    "cline": i_cline,
    "clojure": i_clojure,
    "cloudfoundry": i_cloudfoundry,
    "cmake": i_cmake,
    "coala": i_coala,
    "cobol": i_cobol,
    "coconut": i_coconut,
    "code-climate": i_code_climate,
    "code-climate_light": i_code_climate_light,
    "codecov": i_codecov,
    "codeowners": i_codeowners,
    "coderabbit-ai": i_coderabbit_ai,
    "coffee": i_coffee,
    "coldfusion": i_coldfusion,
    "coloredpetrinets": i_coloredpetrinets,
    "command": i_command,
    "commitizen": i_commitizen,
    "commitlint": i_commitlint,
    "concourse": i_concourse,
    "conduct": i_conduct,
    "console": i_console,
    "container": i_container,
    "contentlayer": i_contentlayer,
    "context": i_context,
    "contributing": i_contributing,
    "controller": i_controller,
    "copilot": i_copilot,
    "copilot_light": i_copilot_light,
    "cpp": i_cpp,
    "craco": i_craco,
    "credits": i_credits,
    "crystal": i_crystal,
    "crystal_light": i_crystal_light,
    "csharp": i_csharp,
    "css": i_css,
    "css-map": i_css_map,
    "cucumber": i_cucumber,
    "cuda": i_cuda,
    "cue": i_cue,
    "cursor": i_cursor,
    "cursor_light": i_cursor_light,
    "cypress": i_cypress,
    "d": i_d,
    "dart": i_dart,
    "dart_generated": i_dart_generated,
    "database": i_database,
    "deepsource": i_deepsource,
    "denizenscript": i_denizenscript,
    "deno": i_deno,
    "deno_light": i_deno_light,
    "dependabot": i_dependabot,
    "dependencies-update": i_dependencies_update,
    "dhall": i_dhall,
    "diff": i_diff,
    "dinophp": i_dinophp,
    "disc": i_disc,
    "django": i_django,
    "dll": i_dll,
    "docker": i_docker,
    "doctex-installer": i_doctex_installer,
    "document": i_document,
    "dotjs": i_dotjs,
    "drawio": i_drawio,
    "drizzle": i_drizzle,
    "drone": i_drone,
    "drone_light": i_drone_light,
    "dtx": i_dtx,
    "duc": i_duc,
    "dune": i_dune,
    "edge": i_edge,
    "editorconfig": i_editorconfig,
    "ejs": i_ejs,
    "elixir": i_elixir,
    "elm": i_elm,
    "email": i_email,
    "ember": i_ember,
    "epub": i_epub,
    "erlang": i_erlang,
    "esbuild": i_esbuild,
    "eslint": i_eslint,
    "excalidraw": i_excalidraw,
    "exe": i_exe,
    "expo": i_expo,
    "expo_light": i_expo_light,
    "fastlane": i_fastlane,
    "favicon": i_favicon,
    "figma": i_figma,
    "file": i_file,
    "firebase": i_firebase,
    "flash": i_flash,
    "flow": i_flow,
    "folder": i_folder,
    "folder-admin": i_folder_admin,
    "folder-admin-open": i_folder_admin_open,
    "folder-android": i_folder_android,
    "folder-android-open": i_folder_android_open,
    "folder-angular": i_folder_angular,
    "folder-angular-open": i_folder_angular_open,
    "folder-animation": i_folder_animation,
    "folder-animation-open": i_folder_animation_open,
    "folder-ansible": i_folder_ansible,
    "folder-ansible-open": i_folder_ansible_open,
    "folder-api": i_folder_api,
    "folder-api-open": i_folder_api_open,
    "folder-apollo": i_folder_apollo,
    "folder-apollo-open": i_folder_apollo_open,
    "folder-app": i_folder_app,
    "folder-app-open": i_folder_app_open,
    "folder-appwrite": i_folder_appwrite,
    "folder-appwrite-open": i_folder_appwrite_open,
    "folder-archive": i_folder_archive,
    "folder-archive-open": i_folder_archive_open,
    "folder-assembly": i_folder_assembly,
    "folder-assembly-open": i_folder_assembly_open,
    "folder-astro": i_folder_astro,
    "folder-astro-open": i_folder_astro_open,
    "folder-atom": i_folder_atom,
    "folder-atom-open": i_folder_atom_open,
    "folder-attachment": i_folder_attachment,
    "folder-attachment-open": i_folder_attachment_open,
    "folder-audio": i_folder_audio,
    "folder-audio-open": i_folder_audio_open,
    "folder-aurelia": i_folder_aurelia,
    "folder-aurelia-open": i_folder_aurelia_open,
    "folder-aws": i_folder_aws,
    "folder-aws-open": i_folder_aws_open,
    "folder-azure-pipelines": i_folder_azure_pipelines,
    "folder-azure-pipelines-open": i_folder_azure_pipelines_open,
    "folder-backup": i_folder_backup,
    "folder-backup-open": i_folder_backup_open,
    "folder-base": i_folder_base,
    "folder-base-open": i_folder_base_open,
    "folder-batch": i_folder_batch,
    "folder-batch-open": i_folder_batch_open,
    "folder-benchmark": i_folder_benchmark,
    "folder-benchmark-open": i_folder_benchmark_open,
    "folder-bibliography": i_folder_bibliography,
    "folder-bibliography-open": i_folder_bibliography_open,
    "folder-bicep": i_folder_bicep,
    "folder-bicep-open": i_folder_bicep_open,
    "folder-blender": i_folder_blender,
    "folder-blender-open": i_folder_blender_open,
    "folder-bloc": i_folder_bloc,
    "folder-bloc-open": i_folder_bloc_open,
    "folder-bluetooth": i_folder_bluetooth,
    "folder-bluetooth-open": i_folder_bluetooth_open,
    "folder-bower": i_folder_bower,
    "folder-bower-open": i_folder_bower_open,
    "folder-bruno": i_folder_bruno,
    "folder-bruno-open": i_folder_bruno_open,
    "folder-buildkite": i_folder_buildkite,
    "folder-buildkite-open": i_folder_buildkite_open,
    "folder-cart": i_folder_cart,
    "folder-cart-open": i_folder_cart_open,
    "folder-changesets": i_folder_changesets,
    "folder-changesets-open": i_folder_changesets_open,
    "folder-ci": i_folder_ci,
    "folder-ci-open": i_folder_ci_open,
    "folder-circleci": i_folder_circleci,
    "folder-circleci-open": i_folder_circleci_open,
    "folder-class": i_folder_class,
    "folder-class-open": i_folder_class_open,
    "folder-claude": i_folder_claude,
    "folder-claude-open": i_folder_claude_open,
    "folder-client": i_folder_client,
    "folder-client-open": i_folder_client_open,
    "folder-cline": i_folder_cline,
    "folder-cline-open": i_folder_cline_open,
    "folder-cloud-functions": i_folder_cloud_functions,
    "folder-cloud-functions-open": i_folder_cloud_functions_open,
    "folder-cloudflare": i_folder_cloudflare,
    "folder-cloudflare-open": i_folder_cloudflare_open,
    "folder-cluster": i_folder_cluster,
    "folder-cluster-open": i_folder_cluster_open,
    "folder-cobol": i_folder_cobol,
    "folder-cobol-open": i_folder_cobol_open,
    "folder-command": i_folder_command,
    "folder-command-open": i_folder_command_open,
    "folder-components": i_folder_components,
    "folder-components-open": i_folder_components_open,
    "folder-config": i_folder_config,
    "folder-config-open": i_folder_config_open,
    "folder-connection": i_folder_connection,
    "folder-connection-open": i_folder_connection_open,
    "folder-console": i_folder_console,
    "folder-console-open": i_folder_console_open,
    "folder-constant": i_folder_constant,
    "folder-constant-open": i_folder_constant_open,
    "folder-container": i_folder_container,
    "folder-container-open": i_folder_container_open,
    "folder-content": i_folder_content,
    "folder-content-open": i_folder_content_open,
    "folder-context": i_folder_context,
    "folder-context-open": i_folder_context_open,
    "folder-contract": i_folder_contract,
    "folder-contract-open": i_folder_contract_open,
    "folder-controller": i_folder_controller,
    "folder-controller-open": i_folder_controller_open,
    "folder-core": i_folder_core,
    "folder-core-open": i_folder_core_open,
    "folder-coverage": i_folder_coverage,
    "folder-coverage-open": i_folder_coverage_open,
    "folder-css": i_folder_css,
    "folder-css-open": i_folder_css_open,
    "folder-cue": i_folder_cue,
    "folder-cue-open": i_folder_cue_open,
    "folder-cursor": i_folder_cursor,
    "folder-cursor-open": i_folder_cursor_open,
    "folder-cursor-open_light": i_folder_cursor_open_light,
    "folder-cursor_light": i_folder_cursor_light,
    "folder-custom": i_folder_custom,
    "folder-custom-open": i_folder_custom_open,
    "folder-cypress": i_folder_cypress,
    "folder-cypress-open": i_folder_cypress_open,
    "folder-dal": i_folder_dal,
    "folder-dal-open": i_folder_dal_open,
    "folder-dart": i_folder_dart,
    "folder-dart-open": i_folder_dart_open,
    "folder-database": i_folder_database,
    "folder-database-open": i_folder_database_open,
    "folder-debug": i_folder_debug,
    "folder-debug-open": i_folder_debug_open,
    "folder-decorators": i_folder_decorators,
    "folder-decorators-open": i_folder_decorators_open,
    "folder-delta": i_folder_delta,
    "folder-delta-open": i_folder_delta_open,
    "folder-deprecated": i_folder_deprecated,
    "folder-deprecated-open": i_folder_deprecated_open,
    "folder-desktop": i_folder_desktop,
    "folder-desktop-open": i_folder_desktop_open,
    "folder-development": i_folder_development,
    "folder-development-open": i_folder_development_open,
    "folder-directive": i_folder_directive,
    "folder-directive-open": i_folder_directive_open,
    "folder-dist": i_folder_dist,
    "folder-dist-open": i_folder_dist_open,
    "folder-docker": i_folder_docker,
    "folder-docker-open": i_folder_docker_open,
    "folder-docs": i_folder_docs,
    "folder-docs-open": i_folder_docs_open,
    "folder-download": i_folder_download,
    "folder-download-open": i_folder_download_open,
    "folder-drizzle": i_folder_drizzle,
    "folder-drizzle-open": i_folder_drizzle_open,
    "folder-dump": i_folder_dump,
    "folder-dump-open": i_folder_dump_open,
    "folder-eas": i_folder_eas,
    "folder-eas-open": i_folder_eas_open,
    "folder-element": i_folder_element,
    "folder-element-open": i_folder_element_open,
    "folder-enum": i_folder_enum,
    "folder-enum-open": i_folder_enum_open,
    "folder-environment": i_folder_environment,
    "folder-environment-open": i_folder_environment_open,
    "folder-error": i_folder_error,
    "folder-error-open": i_folder_error_open,
    "folder-eslint": i_folder_eslint,
    "folder-eslint-open": i_folder_eslint_open,
    "folder-event": i_folder_event,
    "folder-event-open": i_folder_event_open,
    "folder-examples": i_folder_examples,
    "folder-examples-open": i_folder_examples_open,
    "folder-expo": i_folder_expo,
    "folder-expo-open": i_folder_expo_open,
    "folder-export": i_folder_export,
    "folder-export-open": i_folder_export_open,
    "folder-fastlane": i_folder_fastlane,
    "folder-fastlane-open": i_folder_fastlane_open,
    "folder-favicon": i_folder_favicon,
    "folder-favicon-open": i_folder_favicon_open,
    "folder-features": i_folder_features,
    "folder-features-open": i_folder_features_open,
    "folder-filter": i_folder_filter,
    "folder-filter-open": i_folder_filter_open,
    "folder-firebase": i_folder_firebase,
    "folder-firebase-open": i_folder_firebase_open,
    "folder-firestore": i_folder_firestore,
    "folder-firestore-open": i_folder_firestore_open,
    "folder-flow": i_folder_flow,
    "folder-flow-open": i_folder_flow_open,
    "folder-flutter": i_folder_flutter,
    "folder-flutter-open": i_folder_flutter_open,
    "folder-font": i_folder_font,
    "folder-font-open": i_folder_font_open,
    "folder-forgejo": i_folder_forgejo,
    "folder-forgejo-open": i_folder_forgejo_open,
    "folder-form": i_folder_form,
    "folder-form-open": i_folder_form_open,
    "folder-functions": i_folder_functions,
    "folder-functions-open": i_folder_functions_open,
    "folder-gamemaker": i_folder_gamemaker,
    "folder-gamemaker-open": i_folder_gamemaker_open,
    "folder-gemini-ai": i_folder_gemini_ai,
    "folder-gemini-ai-open": i_folder_gemini_ai_open,
    "folder-generator": i_folder_generator,
    "folder-generator-open": i_folder_generator_open,
    "folder-gh-workflows": i_folder_gh_workflows,
    "folder-gh-workflows-open": i_folder_gh_workflows_open,
    "folder-git": i_folder_git,
    "folder-git-open": i_folder_git_open,
    "folder-gitea": i_folder_gitea,
    "folder-gitea-open": i_folder_gitea_open,
    "folder-gitea-workflows": i_folder_gitea_workflows,
    "folder-gitea-workflows-open": i_folder_gitea_workflows_open,
    "folder-github": i_folder_github,
    "folder-github-open": i_folder_github_open,
    "folder-gitlab": i_folder_gitlab,
    "folder-gitlab-open": i_folder_gitlab_open,
    "folder-global": i_folder_global,
    "folder-global-open": i_folder_global_open,
    "folder-go": i_folder_go,
    "folder-go-open": i_folder_go_open,
    "folder-godot": i_folder_godot,
    "folder-godot-open": i_folder_godot_open,
    "folder-gradle": i_folder_gradle,
    "folder-gradle-open": i_folder_gradle_open,
    "folder-graphql": i_folder_graphql,
    "folder-graphql-open": i_folder_graphql_open,
    "folder-guard": i_folder_guard,
    "folder-guard-open": i_folder_guard_open,
    "folder-gulp": i_folder_gulp,
    "folder-gulp-open": i_folder_gulp_open,
    "folder-helm": i_folder_helm,
    "folder-helm-open": i_folder_helm_open,
    "folder-helper": i_folder_helper,
    "folder-helper-open": i_folder_helper_open,
    "folder-home": i_folder_home,
    "folder-home-open": i_folder_home_open,
    "folder-hook": i_folder_hook,
    "folder-hook-open": i_folder_hook_open,
    "folder-husky": i_folder_husky,
    "folder-husky-open": i_folder_husky_open,
    "folder-i18n": i_folder_i18n,
    "folder-i18n-open": i_folder_i18n_open,
    "folder-images": i_folder_images,
    "folder-images-open": i_folder_images_open,
    "folder-import": i_folder_import,
    "folder-import-open": i_folder_import_open,
    "folder-include": i_folder_include,
    "folder-include-open": i_folder_include_open,
    "folder-input": i_folder_input,
    "folder-input-open": i_folder_input_open,
    "folder-instructions": i_folder_instructions,
    "folder-instructions-open": i_folder_instructions_open,
    "folder-intellij": i_folder_intellij,
    "folder-intellij-open": i_folder_intellij_open,
    "folder-intellij-open_light": i_folder_intellij_open_light,
    "folder-intellij_light": i_folder_intellij_light,
    "folder-interceptor": i_folder_interceptor,
    "folder-interceptor-open": i_folder_interceptor_open,
    "folder-interface": i_folder_interface,
    "folder-interface-open": i_folder_interface_open,
    "folder-ios": i_folder_ios,
    "folder-ios-open": i_folder_ios_open,
    "folder-java": i_folder_java,
    "folder-java-open": i_folder_java_open,
    "folder-javascript": i_folder_javascript,
    "folder-javascript-open": i_folder_javascript_open,
    "folder-jinja": i_folder_jinja,
    "folder-jinja-open": i_folder_jinja_open,
    "folder-jinja-open_light": i_folder_jinja_open_light,
    "folder-jinja_light": i_folder_jinja_light,
    "folder-job": i_folder_job,
    "folder-job-open": i_folder_job_open,
    "folder-json": i_folder_json,
    "folder-json-open": i_folder_json_open,
    "folder-jupyter": i_folder_jupyter,
    "folder-jupyter-open": i_folder_jupyter_open,
    "folder-keys": i_folder_keys,
    "folder-keys-open": i_folder_keys_open,
    "folder-kotlin": i_folder_kotlin,
    "folder-kotlin-open": i_folder_kotlin_open,
    "folder-kubernetes": i_folder_kubernetes,
    "folder-kubernetes-open": i_folder_kubernetes_open,
    "folder-kusto": i_folder_kusto,
    "folder-kusto-open": i_folder_kusto_open,
    "folder-layout": i_folder_layout,
    "folder-layout-open": i_folder_layout_open,
    "folder-lefthook": i_folder_lefthook,
    "folder-lefthook-open": i_folder_lefthook_open,
    "folder-less": i_folder_less,
    "folder-less-open": i_folder_less_open,
    "folder-lib": i_folder_lib,
    "folder-lib-open": i_folder_lib_open,
    "folder-license": i_folder_license,
    "folder-license-open": i_folder_license_open,
    "folder-link": i_folder_link,
    "folder-link-open": i_folder_link_open,
    "folder-linux": i_folder_linux,
    "folder-linux-open": i_folder_linux_open,
    "folder-liquibase": i_folder_liquibase,
    "folder-liquibase-open": i_folder_liquibase_open,
    "folder-log": i_folder_log,
    "folder-log-open": i_folder_log_open,
    "folder-lottie": i_folder_lottie,
    "folder-lottie-open": i_folder_lottie_open,
    "folder-lua": i_folder_lua,
    "folder-lua-open": i_folder_lua_open,
    "folder-luau": i_folder_luau,
    "folder-luau-open": i_folder_luau_open,
    "folder-macos": i_folder_macos,
    "folder-macos-open": i_folder_macos_open,
    "folder-mail": i_folder_mail,
    "folder-mail-open": i_folder_mail_open,
    "folder-mappings": i_folder_mappings,
    "folder-mappings-open": i_folder_mappings_open,
    "folder-markdown": i_folder_markdown,
    "folder-markdown-open": i_folder_markdown_open,
    "folder-mercurial": i_folder_mercurial,
    "folder-mercurial-open": i_folder_mercurial_open,
    "folder-messages": i_folder_messages,
    "folder-messages-open": i_folder_messages_open,
    "folder-meta": i_folder_meta,
    "folder-meta-open": i_folder_meta_open,
    "folder-metro": i_folder_metro,
    "folder-metro-open": i_folder_metro_open,
    "folder-middleware": i_folder_middleware,
    "folder-middleware-open": i_folder_middleware_open,
    "folder-migrations": i_folder_migrations,
    "folder-migrations-open": i_folder_migrations_open,
    "folder-mjml": i_folder_mjml,
    "folder-mjml-open": i_folder_mjml_open,
    "folder-mobile": i_folder_mobile,
    "folder-mobile-open": i_folder_mobile_open,
    "folder-mock": i_folder_mock,
    "folder-mock-open": i_folder_mock_open,
    "folder-mojo": i_folder_mojo,
    "folder-mojo-open": i_folder_mojo_open,
    "folder-molecule": i_folder_molecule,
    "folder-molecule-open": i_folder_molecule_open,
    "folder-moon": i_folder_moon,
    "folder-moon-open": i_folder_moon_open,
    "folder-netlify": i_folder_netlify,
    "folder-netlify-open": i_folder_netlify_open,
    "folder-next": i_folder_next,
    "folder-next-open": i_folder_next_open,
    "folder-nginx": i_folder_nginx,
    "folder-nginx-open": i_folder_nginx_open,
    "folder-node": i_folder_node,
    "folder-node-open": i_folder_node_open,
    "folder-nuxt": i_folder_nuxt,
    "folder-nuxt-open": i_folder_nuxt_open,
    "folder-obsidian": i_folder_obsidian,
    "folder-obsidian-open": i_folder_obsidian_open,
    "folder-open": i_folder_open,
    "folder-opencode": i_folder_opencode,
    "folder-opencode-open": i_folder_opencode_open,
    "folder-organism": i_folder_organism,
    "folder-organism-open": i_folder_organism_open,
    "folder-other": i_folder_other,
    "folder-other-open": i_folder_other_open,
    "folder-packages": i_folder_packages,
    "folder-packages-open": i_folder_packages_open,
    "folder-pdf": i_folder_pdf,
    "folder-pdf-open": i_folder_pdf_open,
    "folder-pdm": i_folder_pdm,
    "folder-pdm-open": i_folder_pdm_open,
    "folder-php": i_folder_php,
    "folder-php-open": i_folder_php_open,
    "folder-phpmailer": i_folder_phpmailer,
    "folder-phpmailer-open": i_folder_phpmailer_open,
    "folder-pipe": i_folder_pipe,
    "folder-pipe-open": i_folder_pipe_open,
    "folder-plastic": i_folder_plastic,
    "folder-plastic-open": i_folder_plastic_open,
    "folder-plugin": i_folder_plugin,
    "folder-plugin-open": i_folder_plugin_open,
    "folder-policy": i_folder_policy,
    "folder-policy-open": i_folder_policy_open,
    "folder-postman": i_folder_postman,
    "folder-postman-open": i_folder_postman_open,
    "folder-powershell": i_folder_powershell,
    "folder-powershell-open": i_folder_powershell_open,
    "folder-prisma": i_folder_prisma,
    "folder-prisma-open": i_folder_prisma_open,
    "folder-private": i_folder_private,
    "folder-private-open": i_folder_private_open,
    "folder-project": i_folder_project,
    "folder-project-open": i_folder_project_open,
    "folder-prompts": i_folder_prompts,
    "folder-prompts-open": i_folder_prompts_open,
    "folder-proto": i_folder_proto,
    "folder-proto-open": i_folder_proto_open,
    "folder-public": i_folder_public,
    "folder-public-open": i_folder_public_open,
    "folder-python": i_folder_python,
    "folder-python-open": i_folder_python_open,
    "folder-pytorch": i_folder_pytorch,
    "folder-pytorch-open": i_folder_pytorch_open,
    "folder-quasar": i_folder_quasar,
    "folder-quasar-open": i_folder_quasar_open,
    "folder-queue": i_folder_queue,
    "folder-queue-open": i_folder_queue_open,
    "folder-r": i_folder_r,
    "folder-r-open": i_folder_r_open,
    "folder-redis": i_folder_redis,
    "folder-redis-open": i_folder_redis_open,
    "folder-repository": i_folder_repository,
    "folder-repository-open": i_folder_repository_open,
    "folder-resolver": i_folder_resolver,
    "folder-resolver-open": i_folder_resolver_open,
    "folder-resource": i_folder_resource,
    "folder-resource-open": i_folder_resource_open,
    "folder-review": i_folder_review,
    "folder-review-open": i_folder_review_open,
    "folder-robot": i_folder_robot,
    "folder-robot-open": i_folder_robot_open,
    "folder-routes": i_folder_routes,
    "folder-routes-open": i_folder_routes_open,
    "folder-rules": i_folder_rules,
    "folder-rules-open": i_folder_rules_open,
    "folder-rust": i_folder_rust,
    "folder-rust-open": i_folder_rust_open,
    "folder-salt": i_folder_salt,
    "folder-salt-open": i_folder_salt_open,
    "folder-sandbox": i_folder_sandbox,
    "folder-sandbox-open": i_folder_sandbox_open,
    "folder-sass": i_folder_sass,
    "folder-sass-open": i_folder_sass_open,
    "folder-scala": i_folder_scala,
    "folder-scala-open": i_folder_scala_open,
    "folder-scons": i_folder_scons,
    "folder-scons-open": i_folder_scons_open,
    "folder-scrap": i_folder_scrap,
    "folder-scrap-open": i_folder_scrap_open,
    "folder-scripts": i_folder_scripts,
    "folder-scripts-open": i_folder_scripts_open,
    "folder-secure": i_folder_secure,
    "folder-secure-open": i_folder_secure_open,
    "folder-seeders": i_folder_seeders,
    "folder-seeders-open": i_folder_seeders_open,
    "folder-server": i_folder_server,
    "folder-server-open": i_folder_server_open,
    "folder-serverless": i_folder_serverless,
    "folder-serverless-open": i_folder_serverless_open,
    "folder-shader": i_folder_shader,
    "folder-shader-open": i_folder_shader_open,
    "folder-shared": i_folder_shared,
    "folder-shared-open": i_folder_shared_open,
    "folder-simulations": i_folder_simulations,
    "folder-simulations-open": i_folder_simulations_open,
    "folder-skills": i_folder_skills,
    "folder-skills-open": i_folder_skills_open,
    "folder-snapcraft": i_folder_snapcraft,
    "folder-snapcraft-open": i_folder_snapcraft_open,
    "folder-snippet": i_folder_snippet,
    "folder-snippet-open": i_folder_snippet_open,
    "folder-src": i_folder_src,
    "folder-src-open": i_folder_src_open,
    "folder-src-tauri": i_folder_src_tauri,
    "folder-src-tauri-open": i_folder_src_tauri_open,
    "folder-stack": i_folder_stack,
    "folder-stack-open": i_folder_stack_open,
    "folder-stencil": i_folder_stencil,
    "folder-stencil-open": i_folder_stencil_open,
    "folder-store": i_folder_store,
    "folder-store-open": i_folder_store_open,
    "folder-storybook": i_folder_storybook,
    "folder-storybook-open": i_folder_storybook_open,
    "folder-stylus": i_folder_stylus,
    "folder-stylus-open": i_folder_stylus_open,
    "folder-sublime": i_folder_sublime,
    "folder-sublime-open": i_folder_sublime_open,
    "folder-supabase": i_folder_supabase,
    "folder-supabase-open": i_folder_supabase_open,
    "folder-svelte": i_folder_svelte,
    "folder-svelte-open": i_folder_svelte_open,
    "folder-svg": i_folder_svg,
    "folder-svg-open": i_folder_svg_open,
    "folder-swift": i_folder_swift,
    "folder-swift-open": i_folder_swift_open,
    "folder-syntax": i_folder_syntax,
    "folder-syntax-open": i_folder_syntax_open,
    "folder-target": i_folder_target,
    "folder-target-open": i_folder_target_open,
    "folder-taskfile": i_folder_taskfile,
    "folder-taskfile-open": i_folder_taskfile_open,
    "folder-tasks": i_folder_tasks,
    "folder-tasks-open": i_folder_tasks_open,
    "folder-television": i_folder_television,
    "folder-television-open": i_folder_television_open,
    "folder-temp": i_folder_temp,
    "folder-temp-open": i_folder_temp_open,
    "folder-template": i_folder_template,
    "folder-template-open": i_folder_template_open,
    "folder-terraform": i_folder_terraform,
    "folder-terraform-open": i_folder_terraform_open,
    "folder-test": i_folder_test,
    "folder-test-open": i_folder_test_open,
    "folder-theme": i_folder_theme,
    "folder-theme-open": i_folder_theme_open,
    "folder-toc": i_folder_toc,
    "folder-toc-open": i_folder_toc_open,
    "folder-tools": i_folder_tools,
    "folder-tools-open": i_folder_tools_open,
    "folder-trash": i_folder_trash,
    "folder-trash-open": i_folder_trash_open,
    "folder-trigger": i_folder_trigger,
    "folder-trigger-open": i_folder_trigger_open,
    "folder-turborepo": i_folder_turborepo,
    "folder-turborepo-open": i_folder_turborepo_open,
    "folder-typescript": i_folder_typescript,
    "folder-typescript-open": i_folder_typescript_open,
    "folder-ui": i_folder_ui,
    "folder-ui-open": i_folder_ui_open,
    "folder-unity": i_folder_unity,
    "folder-unity-open": i_folder_unity_open,
    "folder-update": i_folder_update,
    "folder-update-open": i_folder_update_open,
    "folder-upload": i_folder_upload,
    "folder-upload-open": i_folder_upload_open,
    "folder-utils": i_folder_utils,
    "folder-utils-open": i_folder_utils_open,
    "folder-vercel": i_folder_vercel,
    "folder-vercel-open": i_folder_vercel_open,
    "folder-verdaccio": i_folder_verdaccio,
    "folder-verdaccio-open": i_folder_verdaccio_open,
    "folder-video": i_folder_video,
    "folder-video-open": i_folder_video_open,
    "folder-views": i_folder_views,
    "folder-views-open": i_folder_views_open,
    "folder-vm": i_folder_vm,
    "folder-vm-open": i_folder_vm_open,
    "folder-vscode": i_folder_vscode,
    "folder-vscode-open": i_folder_vscode_open,
    "folder-vue": i_folder_vue,
    "folder-vue-open": i_folder_vue_open,
    "folder-vuepress": i_folder_vuepress,
    "folder-vuepress-open": i_folder_vuepress_open,
    "folder-wakatime": i_folder_wakatime,
    "folder-wakatime-open": i_folder_wakatime_open,
    "folder-webpack": i_folder_webpack,
    "folder-webpack-open": i_folder_webpack_open,
    "folder-windows": i_folder_windows,
    "folder-windows-open": i_folder_windows_open,
    "folder-wordpress": i_folder_wordpress,
    "folder-wordpress-open": i_folder_wordpress_open,
    "folder-yarn": i_folder_yarn,
    "folder-yarn-open": i_folder_yarn_open,
    "folder-zeabur": i_folder_zeabur,
    "folder-zeabur-open": i_folder_zeabur_open,
    "folder-zed": i_folder_zed,
    "folder-zed-open": i_folder_zed_open,
    "font": i_font,
    "forth": i_forth,
    "fortran": i_fortran,
    "foxpro": i_foxpro,
    "freemarker": i_freemarker,
    "fsharp": i_fsharp,
    "fusebox": i_fusebox,
    "gamemaker": i_gamemaker,
    "garden": i_garden,
    "gatsby": i_gatsby,
    "gcp": i_gcp,
    "gemfile": i_gemfile,
    "gemini": i_gemini,
    "gemini-ai": i_gemini_ai,
    "git": i_git,
    "github-sponsors": i_github_sponsors,
    "gitlab": i_gitlab,
    "gitpod": i_gitpod,
    "gleam": i_gleam,
    "gnuplot": i_gnuplot,
    "go": i_go,
    "go-mod": i_go_mod,
    "godot": i_godot,
    "godot-assets": i_godot_assets,
    "google": i_google,
    "gradle": i_gradle,
    "grafana-alloy": i_grafana_alloy,
    "grain": i_grain,
    "graphcool": i_graphcool,
    "graphql": i_graphql,
    "gridsome": i_gridsome,
    "groovy": i_groovy,
    "grunt": i_grunt,
    "gulp": i_gulp,
    "h": i_h,
    "hack": i_hack,
    "hadolint": i_hadolint,
    "haml": i_haml,
    "handlebars": i_handlebars,
    "happo": i_happo,
    "hardhat": i_hardhat,
    "harmonix": i_harmonix,
    "haskell": i_haskell,
    "haxe": i_haxe,
    "hcl": i_hcl,
    "hcl_light": i_hcl_light,
    "helm": i_helm,
    "heroku": i_heroku,
    "hex": i_hex,
    "hip": i_hip,
    "histoire": i_histoire,
    "hjson": i_hjson,
    "horusec": i_horusec,
    "hosts": i_hosts,
    "hosts_light": i_hosts_light,
    "hpp": i_hpp,
    "html": i_html,
    "http": i_http,
    "huff": i_huff,
    "huff_light": i_huff_light,
    "hurl": i_hurl,
    "husky": i_husky,
    "i18n": i_i18n,
    "idris": i_idris,
    "ifanr-cloud": i_ifanr_cloud,
    "image": i_image,
    "imba": i_imba,
    "installation": i_installation,
    "instructions": i_instructions,
    "ionic": i_ionic,
    "istanbul": i_istanbul,
    "jar": i_jar,
    "java": i_java,
    "javaclass": i_javaclass,
    "javascript": i_javascript,
    "javascript-map": i_javascript_map,
    "jenkins": i_jenkins,
    "jest": i_jest,
    "jinja": i_jinja,
    "jinja_light": i_jinja_light,
    "jsconfig": i_jsconfig,
    "json": i_json,
    "json_schema": i_json_schema,
    "jsr": i_jsr,
    "jsr_light": i_jsr_light,
    "julia": i_julia,
    "jupyter": i_jupyter,
    "just": i_just,
    "karma": i_karma,
    "kcl": i_kcl,
    "key": i_key,
    "keystatic": i_keystatic,
    "kivy": i_kivy,
    "kl": i_kl,
    "knip": i_knip,
    "kotlin": i_kotlin,
    "kubernetes": i_kubernetes,
    "kusto": i_kusto,
    "label": i_label,
    "laravel": i_laravel,
    "latexmk": i_latexmk,
    "lbx": i_lbx,
    "lean": i_lean,
    "lefthook": i_lefthook,
    "lerna": i_lerna,
    "less": i_less,
    "liara": i_liara,
    "lib": i_lib,
    "license": i_license,
    "lighthouse": i_lighthouse,
    "lilypond": i_lilypond,
    "lintstaged": i_lintstaged,
    "liquid": i_liquid,
    "lisp": i_lisp,
    "livescript": i_livescript,
    "lock": i_lock,
    "log": i_log,
    "lolcode": i_lolcode,
    "lottie": i_lottie,
    "lua": i_lua,
    "luau": i_luau,
    "lynx": i_lynx,
    "lyric": i_lyric,
    "macaulay2": i_macaulay2,
    "makefile": i_makefile,
    "markdoc": i_markdoc,
    "markdoc-config": i_markdoc_config,
    "markdown": i_markdown,
    "markdownlint": i_markdownlint,
    "markojs": i_markojs,
    "mathematica": i_mathematica,
    "maven": i_maven,
    "mdsvex": i_mdsvex,
    "mdx": i_mdx,
    "mercurial": i_mercurial,
    "merlin": i_merlin,
    "mermaid": i_mermaid,
    "meson": i_meson,
    "metro": i_metro,
    "minecraft": i_minecraft,
    "minecraft-fabric": i_minecraft_fabric,
    "mint": i_mint,
    "mist": i_mist,
    "mjml": i_mjml,
    "mocha": i_mocha,
    "modernizr": i_modernizr,
    "mojo": i_mojo,
    "moon": i_moon,
    "moonscript": i_moonscript,
    "mrpack": i_mrpack,
    "mxml": i_mxml,
    "nano-staged": i_nano_staged,
    "nano-staged_light": i_nano_staged_light,
    "ndst": i_ndst,
    "nest": i_nest,
    "netlify": i_netlify,
    "netlify_light": i_netlify_light,
    "next": i_next,
    "next_light": i_next_light,
    "nextflow": i_nextflow,
    "nginx": i_nginx,
    "nim": i_nim,
    "nix": i_nix,
    "nodejs": i_nodejs,
    "nodemon": i_nodemon,
    "npm": i_npm,
    "nuget": i_nuget,
    "nunjucks": i_nunjucks,
    "nuxt": i_nuxt,
    "nx": i_nx,
    "objective-c": i_objective_c,
    "objective-cpp": i_objective_cpp,
    "ocaml": i_ocaml,
    "odin": i_odin,
    "onnx": i_onnx,
    "opa": i_opa,
    "opam": i_opam,
    "openapi": i_openapi,
    "openapi_light": i_openapi_light,
    "opencode": i_opencode,
    "opencode_light": i_opencode_light,
    "opentofu": i_opentofu,
    "opentofu_light": i_opentofu_light,
    "otne": i_otne,
    "oxc": i_oxc,
    "packship": i_packship,
    "palette": i_palette,
    "panda": i_panda,
    "parcel": i_parcel,
    "pascal": i_pascal,
    "pawn": i_pawn,
    "payload": i_payload,
    "payload_light": i_payload_light,
    "pdf": i_pdf,
    "pdm": i_pdm,
    "peg": i_peg,
    "percy": i_percy,
    "perl": i_perl,
    "php": i_php,
    "php-cs-fixer": i_php_cs_fixer,
    "phpstan": i_phpstan,
    "phpunit": i_phpunit,
    "pinejs": i_pinejs,
    "pipeline": i_pipeline,
    "pkl": i_pkl,
    "plastic": i_plastic,
    "playwright": i_playwright,
    "plop": i_plop,
    "pm2-ecosystem": i_pm2_ecosystem,
    "pnpm": i_pnpm,
    "pnpm_light": i_pnpm_light,
    "poetry": i_poetry,
    "postcss": i_postcss,
    "posthtml": i_posthtml,
    "powerpoint": i_powerpoint,
    "powershell": i_powershell,
    "pre-commit": i_pre_commit,
    "prettier": i_prettier,
    "prisma": i_prisma,
    "processing": i_processing,
    "prolog": i_prolog,
    "prompt": i_prompt,
    "proto": i_proto,
    "protractor": i_protractor,
    "pug": i_pug,
    "puppet": i_puppet,
    "puppeteer": i_puppeteer,
    "purescript": i_purescript,
    "python": i_python,
    "python-misc": i_python_misc,
    "pytorch": i_pytorch,
    "qsharp": i_qsharp,
    "quarto": i_quarto,
    "quasar": i_quasar,
    "quokka": i_quokka,
    "r": i_r,
    "racket": i_racket,
    "raml": i_raml,
    "razor": i_razor,
    "rbxmk": i_rbxmk,
    "rc": i_rc,
    "react": i_react,
    "react_ts": i_react_ts,
    "readme": i_readme,
    "reason": i_reason,
    "red": i_red,
    "regedit": i_regedit,
    "remark": i_remark,
    "remix": i_remix,
    "remix_light": i_remix_light,
    "renovate": i_renovate,
    "replit": i_replit,
    "rescript": i_rescript,
    "rescript-interface": i_rescript_interface,
    "restql": i_restql,
    "riot": i_riot,
    "roadmap": i_roadmap,
    "roblox": i_roblox,
    "robot": i_robot,
    "robots": i_robots,
    "rocket": i_rocket,
    "rolldown": i_rolldown,
    "rollup": i_rollup,
    "rome": i_rome,
    "routing": i_routing,
    "rspec": i_rspec,
    "rstack": i_rstack,
    "rubocop": i_rubocop,
    "rubocop_light": i_rubocop_light,
    "ruby": i_ruby,
    "ruff": i_ruff,
    "rust": i_rust,
    "safetensors": i_safetensors,
    "salt": i_salt,
    "san": i_san,
    "sas": i_sas,
    "sass": i_sass,
    "sbt": i_sbt,
    "scala": i_scala,
    "scheme": i_scheme,
    "scons": i_scons,
    "scons_light": i_scons_light,
    "screwdriver": i_screwdriver,
    "search": i_search,
    "semantic-release": i_semantic_release,
    "semantic-release_light": i_semantic_release_light,
    "semgrep": i_semgrep,
    "sentry": i_sentry,
    "sequelize": i_sequelize,
    "serverless": i_serverless,
    "settings": i_settings,
    "shader": i_shader,
    "shellcheck": i_shellcheck,
    "shellcheck_light": i_shellcheck_light,
    "simulink": i_simulink,
    "siyuan": i_siyuan,
    "sketch": i_sketch,
    "skill": i_skill,
    "slim": i_slim,
    "slint": i_slint,
    "slug": i_slug,
    "smarty": i_smarty,
    "sml": i_sml,
    "snakemake": i_snakemake,
    "snapcraft": i_snapcraft,
    "snowpack": i_snowpack,
    "snowpack_light": i_snowpack_light,
    "snyk": i_snyk,
    "solidity": i_solidity,
    "sonarcloud": i_sonarcloud,
    "spwn": i_spwn,
    "stackblitz": i_stackblitz,
    "stan": i_stan,
    "steadybit": i_steadybit,
    "stencil": i_stencil,
    "stitches": i_stitches,
    "stitches_light": i_stitches_light,
    "storybook": i_storybook,
    "stryker": i_stryker,
    "sty": i_sty,
    "stylable": i_stylable,
    "stylelint": i_stylelint,
    "stylelint_light": i_stylelint_light,
    "stylus": i_stylus,
    "sublime": i_sublime,
    "subtitles": i_subtitles,
    "supabase": i_supabase,
    "svelte": i_svelte,
    "svelte_js": i_svelte_js,
    "svelte_ts": i_svelte_ts,
    "svg": i_svg,
    "svgo": i_svgo,
    "svgr": i_svgr,
    "swagger": i_swagger,
    "sway": i_sway,
    "swc": i_swc,
    "swift": i_swift,
    "syncpack": i_syncpack,
    "table": i_table,
    "tailwindcss": i_tailwindcss,
    "tape": i_tape,
    "taskfile": i_taskfile,
    "tauri": i_tauri,
    "taze": i_taze,
    "tcl": i_tcl,
    "teal": i_teal,
    "templ": i_templ,
    "template": i_template,
    "terraform": i_terraform,
    "test-js": i_test_js,
    "test-jsx": i_test_jsx,
    "test-ts": i_test_ts,
    "tex": i_tex,
    "textlint": i_textlint,
    "tilt": i_tilt,
    "tldraw": i_tldraw,
    "tldraw_light": i_tldraw_light,
    "tobi": i_tobi,
    "tobimake": i_tobimake,
    "toc": i_toc,
    "todo": i_todo,
    "toml": i_toml,
    "toml_light": i_toml_light,
    "toon": i_toon,
    "travis": i_travis,
    "tree": i_tree,
    "trigger": i_trigger,
    "tsconfig": i_tsconfig,
    "tsdoc": i_tsdoc,
    "tsdown": i_tsdown,
    "tsil": i_tsil,
    "tune": i_tune,
    "turborepo": i_turborepo,
    "turborepo_light": i_turborepo_light,
    "twig": i_twig,
    "twine": i_twine,
    "typedoc": i_typedoc,
    "typescript": i_typescript,
    "typescript-def": i_typescript_def,
    "typst": i_typst,
    "uiua": i_uiua,
    "umi": i_umi,
    "uml": i_uml,
    "uml_light": i_uml_light,
    "unity": i_unity,
    "unlicense": i_unlicense,
    "unocss": i_unocss,
    "url": i_url,
    "uv": i_uv,
    "vagrant": i_vagrant,
    "vala": i_vala,
    "vanilla-extract": i_vanilla_extract,
    "varnish": i_varnish,
    "vedic": i_vedic,
    "velite": i_velite,
    "velocity": i_velocity,
    "vercel": i_vercel,
    "vercel_light": i_vercel_light,
    "verdaccio": i_verdaccio,
    "verified": i_verified,
    "verilog": i_verilog,
    "verse": i_verse,
    "verse_light": i_verse_light,
    "vfl": i_vfl,
    "video": i_video,
    "vim": i_vim,
    "virtual": i_virtual,
    "visualstudio": i_visualstudio,
    "vite": i_vite,
    "vitest": i_vitest,
    "vlang": i_vlang,
    "vscode": i_vscode,
    "vue": i_vue,
    "vue-config": i_vue_config,
    "wakatime": i_wakatime,
    "wakatime_light": i_wakatime_light,
    "wallaby": i_wallaby,
    "wally": i_wally,
    "warp": i_warp,
    "warp_light": i_warp_light,
    "watchman": i_watchman,
    "webassembly": i_webassembly,
    "webhint": i_webhint,
    "webpack": i_webpack,
    "wepy": i_wepy,
    "werf": i_werf,
    "windicss": i_windicss,
    "wolframlanguage": i_wolframlanguage,
    "word": i_word,
    "wrangler": i_wrangler,
    "wxt": i_wxt,
    "xaml": i_xaml,
    "xmake": i_xmake,
    "xml": i_xml,
    "yaml": i_yaml,
    "yang": i_yang,
    "yarn": i_yarn,
    "zeabur": i_zeabur,
    "zeabur_light": i_zeabur_light,
    "zig": i_zig,
    "zip": i_zip,
    "zizmor": i_zizmor,
  },
};
