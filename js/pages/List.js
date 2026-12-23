import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list">
                        <td class="rank">
                            <p v-if="i + 1 <= 150" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Password</div>
                            <p>{{ level.password || 'Free to Copy' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 75"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 150"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}Hz</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Submission Requirements</h3>
                    <p>
                        FULL RULES LIST IS IN #submission-rules IN THE DISCORD
                    </p>
                    <p>
                        Achieved the record without using hacks (Exceptions: CBF, FPS Bypass). We follow pointercrate and AREDL's rules, so Physics bypass is not allowed
                    </p>
                    <p>
                        Achieved the record on the level that is listed on the site - please check the level ID before you submit a record
                    </p>
                    <p>
                        Have either source audio or clicks/taps in the video. Edited audio only does not count
                    </p>
                    <p>
                        Have a CPS or click indicator in your completion if you are using a mod menu/megahack. Completions before 20/12/2026 bypass this rule
                    </p>
                    <p>
                        The recording must have a previous attempt and entire death animation shown before the completion, unless the completion is on the first attempt. The recording also must show you pressing the 'next scramble' button in csTimer before the attempt. No cuts are allowed between showing you clicking the next scramble button and when you begin your attempt. Completions before 20/12/2026 bypass this rule.
                    </p>
                    <p>
                        The recording must also show the endscreen, and have a valid cheat indicator on the endscreen (unless you are vanilla) or the completion will be invalidated.
                    </p>
                    <p>
                        Do not use secret routes or bug routes
                    </p>
                    <p>
                        Hand cam for the cube is required, although hand cam for clicks is optional.
                    </p>
                    <p>
                        Speedhack completions are not accepted
                    </p>
                    <p>
                        Raw footage of atleast 5 minutes in length is required for top 3 completions/verifications (subject to change after more records) to verify the legitimacy of the scrambles (dual audio tracks is optional). Completions before 20/12/2026 bypass this rule
                    </p>
                    <p>
                        If you are using a liveplay (one camera recording your monitor and your cube at the same time), you must have the cube and the ENTIRE monitor visible with no obstructions (other than your hand and the cube). Completions before 20/12/2026 bypass this rule
                    </p>
                    <p>
                        You are NOT allowed to pause during a completion
                    </p>
                    <h4>Solve Requirements</h4>
                    <p>
                        Misscrambles are allowed, but you have to follow the scramble close enough. If a scramble is incorrect, it would be at the discretion of the reviewer. (2x2, Pyraminx, and Skewb requires correct scrambling as they are sprint events)
                    </p>
                    <p>
                        You are allowed to start scrambling from an unsolved state and not solve the entire puzzle again. (exceptions: 2x2, skewb, pyraminx)
                    </p>
                    <p>
                        You are allowed 15 seconds of inspection before you start your attempt, if you go over 15 seconds, your record gets denied. You do not have to time this yourself, as the reviewer will time it themselves if it seems that it is close to 15 seconds.
                    </p>
                    <p>
                        The attempt starts when you start moving in the level. (You may not solve when you are fading into the level, or in the pause after you die). You may only use one unique scramble per attempt.
                    </p>
                    <p>
                        The cube must be solved (no +2s allowed) by the last input required to complete the level. You also MAY NOT do any more turns to your cube after the last input required to beat the level. If you do, your record will be invalidated. (Exception: Doing your last turn while inputting your last click of the level.) (Any attempts to create a loophole for this rule will have your record denied.)
                    </p>
                    <p>
                        Handscrambling is allowed on 4x4, 5x5, 6x6, 7x7, and Megaminx. The handscramble must be scrambled well, and will come down to the opinion of the record reviewer if it is scrambled adequately.
                    </p>
                    <p>
                        The cube must stay in frame for the entire solve, and may not completely leave the camera's vision.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store
    }),
    computed: {
        level() {
            return this.list[this.selected][0];
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner
        this.list = await fetchList();
        this.editors = await fetchEditors();

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
    },
};
