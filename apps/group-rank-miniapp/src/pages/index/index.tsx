import { ActionButton, LoadStatus, PageSkeleton } from "../../components/async-feedback";
import PageFrame from "../../components/page-frame";
import BrandMark from "../../components/brand-mark";
import { useEffect, useRef, useState } from "react";
import { Button, Image, Text, View } from "@tarojs/components";
import Taro, { useDidHide, useDidShow, usePageScroll, useShareAppMessage } from "@tarojs/taro";
import type {
  GroupRankSpaceDto,
  GroupRankBoardDetail,
  GroupRankBoardDto,
  GroupRankTemplate,
  GroupRankDraftDto,
} from "@mono/types";
import {
  currentGroupGeneration,
  GroupContextUnavailableError,
  groupApi,
  newRequestId,
} from "../../lib/api";
import { boardShareWithArt, draftShareWithArt, findSharedTemplate, notebookShareCard, rulesShareCard, shareSelection } from "../../lib/share";
import {
  consumeEntryNavigation,
  currentEntry,
  groupHomeTarget,
} from "../../lib/entry";
import type { EntryIntent } from "../../lib/entry";
import { showGroupReturnHelp } from "../../lib/return-guide";
import { DirectoryRow } from "../../components/book-card";
import { DirectoryExamplesToggle, DirectoryHeading, DirectoryIndex } from "../../components/directory-paper-preview";
import { templateTheme } from "../../lib/theme";
import { formatRules } from "../../lib/format";
import { folio, notebookKey, rememberCreateOrigin, sharedBoardCopies } from "../../lib/notebook";
import { usePageTurn } from "../../lib/use-page-turn";
import NotebookSheet from "../../components/page-corner";
import BoardPaper from "../../components/board-paper";
import { createBoardWarmup } from "../../lib/board-warmup";
import { consumeNativeMediaReturn, nativeMediaInProgress } from "../../lib/native-media";
import { takeUpdateReturn } from "../../lib/update-return";
import { NotebookReader, type ReaderPage, type ReaderPosition } from "../../features/notebook-reader";
import "./index.scss";

function WelcomeCover({ title, description }: { title: string; description: string }) {
  return (
    <View className="welcome-cover">
      <View className="welcome-intro">
        <Text className="welcome-title">{title}</Text>
        <Text className="welcome-description">{description}</Text>
      </View>
      <Image className="welcome-photo" src="/assets/brand/boge-writing.jpg" mode="aspectFill" aria-hidden />
    </View>
  );
}

function WelcomePage({ onCreate }: { onCreate: () => void }) {
  return (
    <>
      <WelcomeCover title="每群一小本" description="榜单和成绩按微信群分开记。" />
      <View className="welcome-actions">
        <View className="welcome-start">
          <Text className="welcome-instruction">把卡片发到想用的群，再从群里点开。</Text>
          <Button className="group-create welcome-primary" openType="share" hoverClass="arena-control-pressed" hoverStartTime={0} hoverStayTime={80}>
            <Text>发到微信群</Text>
            <View className="directory-row-arrow" aria-hidden />
          </Button>
        </View>
        <Button className="welcome-return" hoverClass="directory-link-pressed" hoverStartTime={0} hoverStayTime={60} onClick={() => showGroupReturnHelp()}>
          <View className="welcome-return-copy">
            <Text className="welcome-return-title">已有榜单？</Text>
            <Text className="welcome-return-detail">回原来的群，点小本儿卡片。</Text>
          </View>
          <View className="directory-row-arrow" aria-hidden />
        </Button>
        <Button className="welcome-create" hoverClass="directory-link-pressed" hoverStartTime={0} hoverStayTime={60} onClick={onCreate}>
          <Text>先设计榜单</Text>
          <View className="directory-row-arrow" aria-hidden />
        </Button>
      </View>
    </>
  );
}

export default function Home() {
  const [group, setGroup] = useState<GroupRankSpaceDto | null>(null);
  const [reader, setReader] = useState<ReaderPage | null>(null);
  const [firstDetail, setFirstDetail] = useState<GroupRankBoardDetail | null>(null);
  const readerShare = useRef<GroupRankBoardDetail | null>(null);
  const menuScoreBoard = useRef<string>();
  const [templates, setTemplates] = useState<GroupRankTemplate[]>([]);
  const [sharedId, setSharedId] = useState("");
  const [sharedDraft, setSharedDraft] = useState<GroupRankDraftDto | null>(
    null,
  );
  const [draftError, setDraftError] = useState("");
  const [matchingCopies, setMatchingCopies] = useState<GroupRankBoardDto[]>([]);
  const [unmatchedBoard, setUnmatchedBoard] = useState<"board" | "result">();
  const [error, setError] = useState("");
  const [reopenGroup, setReopenGroup] = useState(false);
  const [updateRecovery, setUpdateRecovery] = useState(false);
  const [templateError, setTemplateError] = useState("");
  const [entryKind, setEntryKind] = useState(currentEntry().kind);
  const [showPlays, setShowPlays] = useState(false);
  const entryIntent = useRef<EntryIntent | null>(null);
  const updateReturn = useRef<ReturnType<typeof takeUpdateReturn>>();
  const [loading, setLoading] = useState(true);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const templatesReady = useRef(false);
  const templatesFetching = useRef(false);
  const [creating, setCreating] = useState<string | null>(null);
  const sequence = useRef(0);
  const pendingCreate = useRef<{
    templateId: string;
    requestId: string;
  } | null>(null);
  const busy = useRef(false);
  const opening = useRef<number>();
  const [turning, setTurning] = useState(false);
  const groupGeneration = useRef<number>();
  const [warmup] = useState(() => createBoardWarmup(groupApi.board, currentGroupGeneration));
  const scrollOffset = useRef(0);
  const readerPosition = useRef<ReaderPosition>({ top: 0 });
  const returnPoint = useRef<{ notebook: string; boardId?: string; position: ReaderPosition }>();
  usePageScroll(({ scrollTop }) => {
    if (!reader && !loading) scrollOffset.current = Math.max(0, scrollTop);
  });
  const isLobby = entryKind === "lobby";
  const groupReady = !isLobby && !!group && !loading;
  // Scroll only after the verified directory or reader has actually mounted.
  useEffect(() => {
    if (!groupReady) return;
    const current = sequence.current;
    const scrollTop = reader ? readerPosition.current.top : scrollOffset.current;
    Taro.nextTick(() => {
      if (sequence.current === current) void Taro.pageScrollTo({ scrollTop, duration: 0 });
    });
  }, [groupReady, reader]);
  const sharedTemplate = findSharedTemplate(templates, sharedId);
  const sharedRules = matchingCopies[0]?.template || sharedDraft?.template || sharedTemplate;
  const recommendation = !sharedRules && sharedId === "recommendation";
  const invitation = groupReady && !reader && !!(sharedRules || sharedId || draftError);
  const directory = groupReady && !invitation;
  const firstPage = directory && !group.boards.length;
  const existing = matchingCopies.length ? matchingCopies
    : group?.boards.filter((board) => recommendation ? board.template.kind === "recommendation"
      : !sharedDraft && board.template.id === sharedTemplate?.id) || [];
  const createRulesId = matchingCopies.length ? "" : sharedDraft?.id || sharedTemplate?.id || "";

  function clearCard() {
    entryIntent.current = null;
    setSharedId("");
    setSharedDraft(null);
    setMatchingCopies([]);
    setUnmatchedBoard(undefined);
    setDraftError("");
  }

  async function loadGroup(current: number, keepDirectory = false) {
    if (!keepDirectory) setGroup(null);
    setError("");
    setReopenGroup(false);
    if (!keepDirectory) setLoading(true);
    try {
      const resume = updateReturn.current;
      const space = await groupApi.currentGroup().catch(async (reason) => {
        if (!resume || !(reason instanceof GroupContextUnavailableError)) throw reason;
        await new Promise(resolve => setTimeout(resolve, 240));
        if (sequence.current !== current) throw reason;
        return groupApi.currentGroup();
      });
      if (sequence.current !== current) return;
      groupGeneration.current = currentGroupGeneration();
      setGroup(space);
      if (keepDirectory) return;
      const previous = returnPoint.current;
      const sameGroup = previous && previous.notebook === notebookKey(space);
      if (previous && !sameGroup) {
        // Group tools in two chats can have identical launch options.
        returnPoint.current = undefined;
        entryIntent.current = currentEntry();
        setSharedId(entryIntent.current.templateId);
        setShowPlays(false);
        pendingCreate.current = null;
        scrollOffset.current = 0;
      }
      const intent = entryIntent.current;
      const savedId = sameGroup ? previous.boardId : resume?.boardId;
      const savedBoard = savedId && space.boards.find(board => board.id === savedId);
      const target = savedBoard ? savedBoard.id : intent ? groupHomeTarget(space.boards, intent) : undefined;
      updateReturn.current = undefined;
      setUnmatchedBoard(intent?.boardId && !target ? (intent.personalResult ? "result" : "board") : undefined);
      if (target) {
        await openBoard(target, { boards: space.boards, position: sameGroup && savedBoard ? previous.position : undefined });
        if (sequence.current !== current) return;
        entryIntent.current = null;
        returnPoint.current = undefined;
        setSharedId("");
        return;
      }
      if (sameGroup && !previous.boardId) scrollOffset.current = previous.position.top;
      returnPoint.current = undefined;
      const copies = intent ? sharedBoardCopies(space.boards, intent) : [];
      setMatchingCopies(copies);
      if (!copies.length && intent?.draftId) {
        setDraftError("");
        try {
          const draft = await groupApi.draft(intent.draftId);
          if (sequence.current === current) setSharedDraft(draft);
        } catch (reason) {
          if (sequence.current === current)
            setDraftError(
              reason instanceof Error
                ? reason.message
                : "分享的规则加载失败，请重试",
            );
        }
      }
    } catch (reason) {
      if (sequence.current !== current) return;
      setGroup(null);
      if (reason instanceof GroupContextUnavailableError)
        setReopenGroup(true);
      else
        setError(
          reason instanceof Error ? reason.message : "暂时无法进入，请稍后重试",
        );
    } finally {
      if (sequence.current === current) setLoading(false);
    }
  }

  async function loadTemplates() {
    if (templatesFetching.current) return;
    templatesFetching.current = true;
    setTemplatesLoading(!templatesReady.current);
    setTemplateError("");
    try {
      const items = await groupApi.templates();
      templatesReady.current = true;
      setTemplates(items);
    } catch {
      if (!templatesReady.current) {
        setTemplateError("玩法暂时加载失败");
      }
    } finally {
      templatesFetching.current = false;
      setTemplatesLoading(false);
    }
  }

  useDidShow(() => {
    const entry = currentEntry();
    const isNewEntry = consumeEntryNavigation();
    updateReturn.current = isNewEntry ? takeUpdateReturn(entry) : undefined;
    setUpdateRecovery(!!updateReturn.current);
    const keepDirectory = !!group && entry.kind !== "lobby" && !isNewEntry && groupGeneration.current === currentGroupGeneration();
    if (reader && !isNewEntry && (consumeNativeMediaReturn() || keepDirectory)) return;
    setReader(null);
    setTurning(false);
    readerShare.current = null;
    menuScoreBoard.current = undefined;
    setEntryKind(entry.kind);
    const current = ++sequence.current;
    if (!keepDirectory) {
      setGroup(null);
      setFirstDetail(null);
    }
    setSharedDraft(null);
    setMatchingCopies([]);
    setUnmatchedBoard(undefined);
    setDraftError("");
    setError("");
    setReopenGroup(false);
    if (isNewEntry) {
      returnPoint.current = undefined;
      scrollOffset.current = 0;
      entryIntent.current = entry;
      setSharedId(entry.templateId);
      setShowPlays(false);
      pendingCreate.current = null;
    } else if (keepDirectory) {
      // Returning from a board must leave the group home usable, without redirect loops.
      returnPoint.current = undefined;
      entryIntent.current = null;
      setSharedId("");
    }
    if (entry.kind === "lobby") {
      setLoading(false);
    } else {
      void loadGroup(current, keepDirectory);
    }
    if (isNewEntry || !templatesReady.current) void loadTemplates();
  });
  useDidHide(() => {
    warmup.clear();
    sequence.current += 1;
    if (!group || loading || nativeMediaInProgress()) return;
    returnPoint.current = {
      notebook: notebookKey(group), boardId: readerShare.current?.id,
      position: reader ? { ...readerPosition.current } : { top: scrollOffset.current },
    };
    if (reader) {
      readerPosition.current = { top: 0 };
      readerShare.current = null;
      menuScoreBoard.current = undefined;
      setReader(null);
      setFirstDetail(null);
      setGroup(null);
      setLoading(true);
    }
  });
  useShareAppMessage((event) => {
    if (!groupReady) return notebookShareCard();
    const board = readerShare.current;
    if (board) return boardShareWithArt(board, shareSelection(event, menuScoreBoard.current === board.id));
    if (sharedDraft) return draftShareWithArt(sharedDraft);
    if (sharedTemplate) return rulesShareCard("template", sharedTemplate.id);
    return notebookShareCard();
  });

  async function create(templateId: string, isDraft = false) {
    if (busy.current || !group) return;
    busy.current = true;
    setCreating(templateId);
    const current = sequence.current;
    if (pendingCreate.current?.templateId !== templateId)
      pendingCreate.current = { templateId, requestId: newRequestId() };
    try {
      const intent = entryIntent.current;
      const createBoard = isDraft ? groupApi.createDraftBoard : groupApi.createBoard;
      const requestId = pendingCreate.current.requestId;
      const board = intent?.boardId && !intent.personalResult
        ? await createBoard(templateId, requestId, intent.boardId)
        : await createBoard(templateId, requestId);
      pendingCreate.current = null;
      if (sequence.current !== current) return;
      clearCard();
      await Taro.navigateTo({
        url: `/pages/board/index?id=${encodeURIComponent(board.id)}`,
      });
    } catch (reason) {
      if (sequence.current === current)
        Taro.showToast({
          title: reason instanceof Error ? reason.message : "创建失败",
          icon: "none",
        });
    } finally {
      busy.current = false;
      setCreating(null);
    }
  }

  const newBoard = (query = "") => {
    rememberCreateOrigin(group);
    return Taro.navigateTo({
      url: `/pages/create/index${query ? `?${query}` : ""}`,
    });
  };

  async function openBoard(id: string, entry?: { boards: GroupRankBoardDto[]; position?: ReaderPosition }) {
    const boards = entry?.boards ?? group?.boards ?? [];
    const current = sequence.current;
    const index = boards.findIndex(board => board.id === id);
    if (opening.current === current || index < 0) return;
    opening.current = current;
    const generation = currentGroupGeneration();
    const stillHere = () => current === sequence.current && generation === currentGroupGeneration();
    setTurning(true);
    try {
      const detail = await warmup.read(id);
      if (!stillHere()) return;
      if (detail.id !== id) throw new Error("榜单加载失败");
      if (!entry && entryIntent.current) clearCard();
      readerShare.current = detail;
      readerPosition.current = entry?.position ?? { top: 0 };
      setReader({ directory: boards, index, detail });
    } catch (reason) {
      if (entry) throw reason;
      if (stillHere())
        Taro.showToast({
          title: reason instanceof Error ? reason.message : "暂时无法打开榜单",
          icon: "none",
        });
    } finally {
      if (opening.current === current) {
        opening.current = undefined;
        setTurning(false);
      }
    }
  }

  const firstBoard = directory ? group.boards[0] : undefined;
  useEffect(() => {
    if (reader || loading || !firstBoard) return;
    return warmup.schedule([firstBoard.id], setFirstDetail);
  }, [reader, firstBoard, loading, warmup]);
  const turnLocked = loading || turning || creating !== null;
  function turnToFirstBoard() {
    if (firstBoard && !turnLocked && !busy.current)
      void openBoard(firstBoard.id);
  }
  const turnEvents = usePageTurn(!firstBoard || turnLocked, scrollOffset, (direction) => {
    if (direction === 1) turnToFirstBoard();
  });
  const showReturnPanel = !loading && (reopenGroup || (isLobby && updateRecovery));
  const showLobby = isLobby && !loading && !showReturnPanel;
  async function returnToWeChat() {
    try {
      if (Taro.exitMiniProgram) {
        await Taro.exitMiniProgram();
        return;
      }
    } catch { /* Some hosts do not offer a programmatic exit. */ }
    await showGroupReturnHelp();
  }

  const directoryPaper = (
    <View className="home-book theme--volt">
      {showLobby && <WelcomePage onCreate={() => newBoard()} />}
      {directory && !firstPage && <DirectoryHeading count={group.boards.length} disabled={turning} onCreate={() => newBoard()} />}
      {!isLobby && loading && <PageSkeleton variant={returnPoint.current?.boardId || entryIntent.current?.boardId ? "board" : "catalog"} />}
      {showReturnPanel && (
        <View className="home-state group-return-panel">
          <Text className="label">{updateRecovery ? "更新好了" : "从群聊继续"}</Text>
          <Text className="description">回到刚才的微信群，点原来的小本儿卡片或群工具。</Text>
          <ActionButton className="action small-action" onClick={returnToWeChat}>回微信</ActionButton>
          {isLobby ? (
            <Button className="text-action" onClick={() => setUpdateRecovery(false)}>留在大厅</Button>
          ) : (
            <Button className="text-action" onClick={() => loadGroup(sequence.current)}>重新识别本群</Button>
          )}
        </View>
      )}
      {error && !loading && (
        <View className="home-state error">
          <Text className="label">暂时无法进入本群</Text>
          <Text className="description">{error}</Text>
          <Button
            className="directory-retry"
            hoverClass="directory-link-pressed"
            onClick={() => loadGroup(sequence.current)}
          >
            重试
          </Button>
        </View>
      )}
      {directory && !reader && unmatchedBoard && (
        <View className="home-state shared-board-unavailable">
          <Text>{unmatchedBoard === "result" ? "这是原群的成绩卡片。" : "这张榜单不在本群。"}</Text>
          <Text>{unmatchedBoard === "result" ? "名次和成绩不计入本群。请回原群查看。"
            : "请回原群查看，或请群友点「跨群开同款」再分享。"}</Text>
        </View>
      )}
      {invitation && (
        <View className="shared-rules">
          <Text className="home-kicker">群友分享的{recommendation ? "玩法" : "规则"}</Text>
          {sharedRules || recommendation ? (
            <>
              <Text className="shared-title">{sharedRules?.name || "好物推荐榜"}</Text>
              {sharedRules && <Text className="description">
                {sharedRules.unit && `单位 ${sharedRules.unit} · `}{formatRules(sharedRules)}
              </Text>}
              <Text className="shared-boundary">{existing.length
                ? recommendation ? "本群已有推荐榜。" : "本群已有同规则的榜单。"
                : recommendation ? "选一类好物，和群友一起推荐。原群的型号和评价不会带过来。"
                : "只带入规则，成绩从本群重新开始。"}</Text>
              {existing.map((board) => (
                <Button
                  className="directory-row existing-board"
                  hoverClass="directory-link-pressed"
                  key={board.id}
                  disabled={turnLocked}
                  onClick={() => openBoard(board.id)}
                >
                  <View className="directory-row-folio"><Text className="directory-folio-number">{folio(group.boards.indexOf(board))}</Text></View>
                  <View className="directory-row-copy">
                    <Text className="directory-row-name">{board.template.name}</Text>
                    <View className="directory-row-result">
                      {board.status === "open" ? "进行中" : board.status === "paused" ? "已暂停" : "已结束"}
                      {board.summary && ` · ${board.summary.participantCount} 人参与`}
                      {board.recommendationSummary && ` · ${board.recommendationSummary.recommendationCount} 条推荐`}
                    </View>
                  </View>
                  <Text className="existing-open">打开</Text>
                  <View className="directory-row-arrow" aria-hidden />
                </Button>
              ))}
              {(createRulesId || recommendation) && (
                <ActionButton
                  className={existing.length ? "text-action shared-create" : "action"}
                  disabled={turnLocked}
                  loading={creating === createRulesId}
                  pendingLabel="正在创建榜单…"
                  onClick={() => recommendation
                    ? newBoard("kind=recommendation")
                    : create(createRulesId, !!sharedDraft)}
                >
                  {recommendation ? "给推荐榜取名" : existing.length ? "另建一个榜单" : "在本群创建"}
                </ActionButton>
              )}
            </>
          ) : !draftError && templatesLoading ? <LoadStatus label="正在加载规则" /> : (
            <View className="home-state">
              <Text className="description">{draftError || templateError || "这份规则已不可用，请群友重新分享。"}</Text>
              {!!(draftError || templateError) && <Button
                className="directory-retry"
                hoverClass="directory-link-pressed"
                onClick={() => draftError ? loadGroup(sequence.current) : loadTemplates()}
              >重新加载规则</Button>}
            </View>
          )}
          <Button className="text-action shared-dismiss" hoverClass="directory-link-pressed" disabled={turnLocked} onClick={clearCard}>
            查看本群{group.boards.length ? "目录" : "的小本儿"}
          </Button>
        </View>
      )}
      {firstPage && (
        <View className="welcome-actions">
          <WelcomeCover title="本群的小本儿" description="建张榜，和群友一起记成绩。" />
          <Button className="group-create welcome-primary" hoverClass="arena-control-pressed" hoverStartTime={0} hoverStayTime={80} onClick={() => newBoard()}>
            <Text>新建第一张榜</Text>
            <View className="directory-row-arrow" aria-hidden />
          </Button>
        </View>
      )}
      {directory && !firstPage && (
        <>
          <DirectoryIndex boards={group.boards} onOpen={openBoard} />
          <DirectoryExamplesToggle expanded={showPlays} onToggle={() => setShowPlays(previous => !previous)} />
        </>
      )}
      {(showLobby || (directory && (firstPage || showPlays))) && (
        <View className="home-section">
          {(isLobby || firstPage) && <Text className="welcome-examples-title">用个模板</Text>}
          {templatesLoading && <PageSkeleton />}
          {!templatesLoading && templateError && (
            <View className="home-state">
              <Text>{templateError}</Text>
              <Button
                className="text-action"
                hoverClass="directory-link-pressed"
                onClick={loadTemplates}
              >
                重新加载
              </Button>
            </View>
          )}
          {!templatesLoading && !templateError && !templates.length && (
            <View className="home-state">暂时没有可用的玩法</View>
          )}
          {!!templates.length && (
            <View className="play-list">
              {templates.map((item) => (
                <DirectoryRow
                  key={item.id}
                  title={item.name}
                  theme={templateTheme(item)}
                  onOpen={() => newBoard(`template=${encodeURIComponent(item.id)}`)}
                >
                  <Text>{item.metric}{item.unit ? ` · ${item.unit}` : ""}</Text>
                </DirectoryRow>
              ))}
            </View>
          )}
        </View>
      )}
      {directory && (
        <View className="home-footer-actions">
          <Button className="text-action group-return-help" hoverClass="directory-link-pressed" hoverStartTime={0} hoverStayTime={60} onClick={() => showGroupReturnHelp()}>
            下次怎么打开？
          </Button>
        </View>
      )}
      {firstBoard && (
        <View className="home-corner-space">
        </View>
      )}
    </View>
  );

  if (reader) return <NotebookReader
    initialPage={reader}
    readerPosition={readerPosition.current}
    directoryPaper={directoryPaper}
    onMenuScoreChange={id => { menuScoreBoard.current = id; }}
    onBoardChange={board => { readerShare.current = board; }}
    onDirectory={() => {
      readerPosition.current = { top: 0 };
      readerShare.current = null;
      menuScoreBoard.current = undefined;
      clearCard();
      setReader(null);
      void loadGroup(++sequence.current, true);
    }}
  />;

  return (
    <PageFrame
      className={`home theme--volt ${isLobby ? "home-lobby" : "home-group"}`}
      nativeTitle={invitation ? "群友分享" : firstPage ? "本群的小本儿" : directory ? "目录" : "博哥的小本儿"}
      onBack={invitation ? () => { if (!turnLocked) clearCard(); } : undefined}
      header={<BrandMark compact />}
    >
      <View className={`home-content ${firstBoard ? "home-content-turnable" : ""}`} {...turnEvents}>
        <NotebookSheet
          label={firstBoard ? "翻到第一页" : ""}
          leafKey={`directory-${group?.boards.length ?? 0}-${showPlays}`}
          disabled={turnLocked}
          onTurn={turnToFirstBoard}
          next={firstDetail && firstDetail.id === firstBoard?.id
            ? <BoardPaper detail={firstDetail} /> : undefined}
        >
          {directoryPaper}
        </NotebookSheet>
      </View>
    </PageFrame>
  );
}
