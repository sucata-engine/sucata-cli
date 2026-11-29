package addons

import "core:os"
import "core:strings"

git_env :: proc() -> []string {
	env, err := os.environ(context.temp_allocator)
	if err != nil {
		env = {}
	}
	result := make([dynamic]string, context.temp_allocator)
	for entry in env {
		append(&result, entry)
	}
	append(&result, "GIT_TERMINAL_PROMPT=0")
	return result[:]
}

git :: proc(args: []string, cwd := "", allocator := context.allocator) -> (output: string, ok: bool) {
	command := make([dynamic]string, context.temp_allocator)
	append(&command, "git")
	append(&command, ..args)

	state, stdout, stderr, err := os.process_exec(
		os.Process_Desc{command = command[:], working_dir = cwd, env = git_env()},
		context.temp_allocator,
	)
	if err != nil {
		last_error = strings.clone(err == .Not_Exist ? "git was not found, install git and try again" : "could not run git", context.temp_allocator)
		return "", false
	}
	if !state.exited || state.exit_code != 0 {
		last_error = strings.clone(strings.trim_space(string(stderr)), context.temp_allocator)
		return "", false
	}
	return strings.clone(strings.trim_space(string(stdout)), allocator), true
}

last_error: string

Remote_Ref :: struct {
	name:   string,
	commit: string,
}

ls_remote_tags :: proc(url: string) -> (tags: [dynamic]Remote_Ref, ok: bool) {
	output := git({"ls-remote", "--tags", "--refs", url}, allocator = context.temp_allocator) or_return
	tags = make([dynamic]Remote_Ref, context.temp_allocator)
	for line in strings.split_lines_iterator(&output) {
		commit, _, ref := strings.partition(line, "\t")
		if strings.has_prefix(ref, "refs/tags/") {
			append(&tags, Remote_Ref{name = ref[len("refs/tags/"):], commit = commit})
		}
	}
	return tags, true
}

ls_remote_ref :: proc(url: string, ref: string) -> (commit: string, found: bool, ok: bool) {
	output := git({"ls-remote", url, ref}, allocator = context.temp_allocator) or_return
	head_ref := strings.concatenate({"refs/heads/", ref}, context.temp_allocator)
	tag_ref := strings.concatenate({"refs/tags/", ref}, context.temp_allocator)
	peeled_ref := strings.concatenate({tag_ref, "^{}"}, context.temp_allocator)
	matches: [4]string
	for line in strings.split_lines_iterator(&output) {
		sha, _, name := strings.partition(line, "\t")
		switch name {
		case head_ref:
			matches[0] = sha
		case peeled_ref:
			matches[1] = sha
		case tag_ref:
			matches[2] = sha
		case ref:
			matches[3] = sha
		}
	}
	for sha in matches {
		if sha != "" {
			return sha, true, true
		}
	}
	return "", false, true
}

clone_ref :: proc(url: string, ref: string, commit: string, dest: string) -> (head: string, ok: bool) {
	if ref != "" {
		if _, cloned := git({"clone", "--quiet", "--depth", "1", "--branch", ref, url, dest}, allocator = context.temp_allocator); !cloned {
			return "", false
		}
	} else {
		if _, cloned := git({"clone", "--quiet", url, dest}, allocator = context.temp_allocator); !cloned {
			return "", false
		}
		if commit != "" {
			if _, checked := git({"checkout", "--quiet", commit}, dest, context.temp_allocator); !checked {
				return "", false
			}
		}
	}

	head = git({"rev-parse", "HEAD"}, dest) or_return
	if commit != "" && !strings.has_prefix(head, commit) && !strings.has_prefix(commit, head) {
		if _, fetched := git({"fetch", "--quiet", "origin", commit}, dest, context.temp_allocator); fetched {
			git({"checkout", "--quiet", commit}, dest, context.temp_allocator)
			delete(head)
			head = git({"rev-parse", "HEAD"}, dest) or_return
		}
	}
	return head, true
}
