// Generated from schemas/linkml/debrief.yaml via JSON Schema by ts/schemas/scripts/generate.mjs. Do not edit.
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AgentKindEnum".
 */
export type AgentKindEnum = "person" | "software_agent";
/**
 * What the analyst asks of ambiguous cuts (CAP-22): keep the bearing to port or to starboard of the host track's course at each cut's time, as legacy Debrief's Keep port bearing and Keep starboard bearing decide it (by the side of the bearing recorded first); keep the bearing recorded first, or its ambiguous twin, as the analyst clicked it on the map; or make the cuts ambiguous again.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AmbiguityKeepEnum".
 */
export type AmbiguityKeepEnum = "port" | "starboard" | "bearing" | "ambiguous_bearing" | "ambiguous";
/**
 * Units an angle may be stored in (UCUM codes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AngleUnitEnum".
 */
export type AngleUnitEnum = "deg" | "rad";
/**
 * Units an angular rate may be stored in (UCUM codes). Degrees per minute is the analysts' standard for bearing rate.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AngularRateUnitEnum".
 */
export type AngularRateUnitEnum = "deg/min" | "deg/s" | "rad/s";
/**
 * Where an annotation's label is drawn, relative to it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LabelPositionEnum".
 */
export type LabelPositionEnum = "above" | "below" | "left" | "right" | "centre" | "none";
/**
 * How an annotation's line is drawn.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LineStyleEnum".
 */
export type LineStyleEnum = "solid" | "dashed" | "dotted";
/**
 * What an annotation depicts (CAP-03, CAP-04).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationStyleEnum".
 */
export type AnnotationStyleEnum = "label" | "shape" | "chart_furniture" | "note" | "time_period";
/**
 * Units a length may be stored in (UCUM codes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LengthUnitEnum".
 */
export type LengthUnitEnum = "m" | "km" | "[nmi_i]" | "[yd_i]" | "[ft_i]";
/**
 * How an annotation is drawn (CAP-03). Left out, it follows from the geometry: a line string is a line, a polygon an area, a point a label (style label) or a marker, and no geometry a note. Circles and ellipses must say so, since GeoJSON has no curves: their geometry is a polygon that approximates them, for other tools, and their own properties (centre, radius or semi-axes and orientation) say exactly what they are.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationShapeEnum".
 */
export type AnnotationShapeEnum = "line" | "area" | "circle" | "ellipse" | "label" | "marker" | "note";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PointTypeEnum".
 */
export type PointTypeEnum = "Point";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LineStringTypeEnum".
 */
export type LineStringTypeEnum = "LineString";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PolygonTypeEnum".
 */
export type PolygonTypeEnum = "Polygon";
/**
 * Chart furniture a plot can carry (CAP-03). The scale bar is always drawn.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ChartFurnitureEnum".
 */
export type ChartFurnitureEnum = "north_arrow";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationKindEnum".
 */
export type AnnotationKindEnum = "annotation";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ProvActivityKindEnum".
 */
export type ProvActivityKindEnum = "import" | "tool" | "edit" | "delete" | "migration";
/**
 * Units a speed may be stored in (UCUM codes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SpeedUnitEnum".
 */
export type SpeedUnitEnum = "m/s" | "[kn_i]" | "km/h";
/**
 * Units a duration may be stored in (UCUM codes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DurationUnitEnum".
 */
export type DurationUnitEnum = "ms" | "s" | "min" | "h";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FeatureTypeEnum".
 */
export type FeatureTypeEnum = "Feature";
/**
 * How a towed array's position follows the ship (CAP-22; product owner, 24 Oct 2026), legacy Debrief's array centre modes.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ArrayModeEnum".
 */
export type ArrayModeEnum = "worm_in_hole" | "plain";
/**
 * What an asset holds in Debrief terms.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AssetKindEnum".
 */
export type AssetKindEnum = "plot" | "source" | "supporting_file" | "payload" | "result" | "measure_group";
/**
 * The list's column it is sorted by (BRW-06).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserSortEnum".
 */
export type BrowserSortEnum = "title" | "period" | "catalogue" | "platforms" | "tags" | "favourite" | "variable";
/**
 * What a catalogue item is (CAP-26).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ItemKindEnum".
 */
export type ItemKindEnum = "plot" | "result";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CatalogTypeEnum".
 */
export type CatalogTypeEnum = "Catalog";
/**
 * How the map draws each track outside the time window: its context (CAP-29). An analyst's setting for the minimum contrast can show faint as visible, never hidden as anything else.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ContextTracksEnum".
 */
export type ContextTracksEnum = "visible" | "faint" | "hidden";
/**
 * What an item is to the plot.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageItemRoleEnum".
 */
export type CoverageItemRoleEnum = "this_plot" | "drawn_from" | "other";
/**
 * How a source's track is known to be the plot's platform.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageLinkEnum".
 */
export type CoverageLinkEnum = "plot" | "linked" | "proposed";
/**
 * What became of one plot of a cross-plot run (CAP-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CrossPlotOutcomeEnum".
 */
export type CrossPlotOutcomeEnum = "contributed" | "skipped" | "failed" | "not_reached";
/**
 * A track's labels, symbols or direction arrows explicitly turned off (CAP-32), rather than left to Debrief's default.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FixIntervalOffEnum".
 */
export type FixIntervalOffEnum = "off";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackKindEnum".
 */
export type TrackKindEnum = "track";
/**
 * A track's time labels or symbols at every recorded fix (CAP-32), legacy Debrief's "All" (decision, product owner, 15 Oct 2026): still thinned when zoomed out. Not for arrows.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FixIntervalAllEnum".
 */
export type FixIntervalAllEnum = "all";
/**
 * How a track is plotted, as legacy Debrief asked of each track imported (CAP-01, decision, product owner, 14 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlottingModeEnum".
 */
export type PlottingModeEnum = "otg" | "dr";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorObservationsKindEnum".
 */
export type SensorObservationsKindEnum = "sensor_observations";
/**
 * Sensor observation types Debrief imports (CAP-22). Frequency is never imported.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ObservationTypeEnum".
 */
export type ObservationTypeEnum = "bearing" | "ambiguous_bearing";
/**
 * Physical quantity kinds that carry units (SUB-02).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "QuantityKindEnum".
 */
export type QuantityKindEnum = "length" | "speed" | "angle" | "duration" | "angular_rate";
/**
 * Standard formats for opaque payloads (CON-02).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PayloadFormatEnum".
 */
export type PayloadFormatEnum = "arrow" | "parquet" | "geojson";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorKindEnum".
 */
export type SensorKindEnum = "sensor";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorCutKindEnum".
 */
export type SensorCutKindEnum = "sensor_cut";
/**
 * Which of an ambiguous cut's two recorded bearings the analyst kept (CAP-22): the side resolved. Recorded as the bearing kept, not as port or starboard, because which side a bearing is on depends on the host track's course at the cut's time, which a later edit of the track (a move, dead reckoning) can change; what the analyst judged is which bearing was the target's. Debrief says it as port or starboard.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorCutKeptEnum".
 */
export type SensorCutKeptEnum = "bearing" | "ambiguous_bearing";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeKindEnum".
 */
export type NarrativeKindEnum = "narrative";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ResultPresentationEnum".
 */
export type ResultPresentationEnum = "number" | "table" | "graph";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotKindEnum".
 */
export type PlotKindEnum = "plot";
/**
 * How an image is written (decision, product owner, 16 Oct 2026; no JPEG).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageFormatEnum".
 */
export type ImageFormatEnum = "png" | "svg";
/**
 * The size an image is drawn at.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImagePresetEnum".
 */
export type ImagePresetEnum = "screen" | "slide" | "a4_landscape";
/**
 * The colours an image is drawn in.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageThemeEnum".
 */
export type ImageThemeEnum = "current" | "light";
/**
 * Where a step stands, as the after links and the current step say.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StepStateEnum".
 */
export type StepStateEnum = "applied" | "undone" | "abandoned";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FeatureCollectionTypeEnum".
 */
export type FeatureCollectionTypeEnum = "FeatureCollection";
/**
 * Which side of the host's course a bearing is on (CAP-22).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SideEnum".
 */
export type SideEnum = "port" | "starboard";
/**
 * What to do with a file's entries the plot has already.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DuplicatesEnum".
 */
export type DuplicatesEnum = "skip" | "add";
/**
 * What a track edit does (CAP-01).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackEditActionEnum".
 */
export type TrackEditActionEnum = "move" | "rotate" | "shear" | "stretch" | "move_fix" | "set_plotting_mode";
/**
 * Which end of the period a shear or a stretch holds fixed; the other end is the one dragged.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackEditAnchorEnum".
 */
export type TrackEditAnchorEnum = "start" | "end";
/**
 * Where an export is recorded.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ExportLoggedEnum".
 */
export type ExportLoggedEnum = "plot" | "user";
/**
 * The feature taxonomy (TL-06).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FeatureKindEnum".
 */
export type FeatureKindEnum =
  "track" | "annotation" | "sensor_observations" | "plot" | "narrative" | "sensor" | "sensor_cut";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PositionNotationEnum".
 */
export type PositionNotationEnum = "dd" | "dm" | "dms";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimeStyleEnum".
 */
export type TimeStyleEnum = "time" | "date_time" | "dtg";
/**
 * What the service asks of a host (VS Code).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HostRequestKindEnum".
 */
export type HostRequestKindEnum = "export_image";
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ItemTypeEnum".
 */
export type ItemTypeEnum = "Feature";
/**
 * How a store is reached. Only static file catalogues so far (SUB-15).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StoreKindEnum".
 */
export type StoreKindEnum = "file";
/**
 * How a file's track name was matched to one of the plot's tracks.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MatchedByEnum".
 */
export type MatchedByEnum = "name" | "prefix";
/**
 * How a measure's value is written for people, by the formatting service (SUB-04).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureDisplayEnum".
 */
export type MeasureDisplayEnum = "quantity" | "range" | "bearing" | "relative_bearing" | "depth";
/**
 * What a measure is of.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureSubjectEnum".
 */
export type MeasureSubjectEnum = "relative" | "own";
/**
 * Which of its rows in the Outline a TMA solution selected alone was chosen by (set_selection).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OutlineRowEnum".
 */
export type OutlineRowEnum = "solution" | "leg" | "position";
/**
 * Parameter kinds Debrief can build a form for (TL-07).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ParameterKindEnum".
 */
export type ParameterKindEnum = "number" | "integer" | "string" | "boolean" | "choice" | "quantity" | "time";
/**
 * What a Timeline row is.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimelineEntryKindEnum".
 */
export type TimelineEntryKindEnum = "narrative" | "annotation" | "fix_comment" | "coverage";
/**
 * What a tool may return (TL-11).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolOutputKindEnum".
 */
export type ToolOutputKindEnum =
  "new_features" | "modified_features" | "deleted_features" | "non_spatial" | "named_sets" | "state_change";
/**
 * Whether a track in the Tote has values at current time.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteRowStatusEnum".
 */
export type ToteRowStatusEnum = "ok" | "no_data" | "missing";
/**
 * Which side of the fix at the time given a split falls.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SplitSideEnum".
 */
export type SplitSideEnum = "before" | "after";
/**
 * How tracks imported are plotted: ask for each track (the default), or one choice the analyst said to use for future imports. User state, kept here and never in a catalogue or a plot file.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackImportModeEnum".
 */
export type TrackImportModeEnum = "ask" | "otg" | "dr";
/**
 * Any of WebviewMessageBase's classes, told apart by kind.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "WebviewMessage".
 */
export type WebviewMessage =
  | ReadyMessage
  | ShowPlotMessage
  | SetSelectionMessage
  | SelectionChangedMessage
  | SetTimeMessage
  | TimeChangedMessage
  | SetViewportMessage
  | ViewportChangedMessage
  | ShowHiddenMessage
  | ShowFormMessage
  | RunToolMessage
  | CancelMessage
  | FormBusyMessage
  | FormErrorMessage
  | ShowResultsMessage
  | ShowTimeMessage
  | WindowChangedMessage
  | ContextChangedMessage
  | SetContextMessage
  | ShowAnnotationFormMessage
  | SaveAnnotationMessage
  | DeleteAnnotationMessage
  | EditAnnotationMessage
  | AnnotationDrawnMessage
  | EditTrackMessage
  | ShowFixesMessage
  | ShowToteMessage
  | ToteChangedMessage
  | SetToteMessage
  | ShowTimelineMessage
  | NarrativeOnMapChangedMessage
  | PlayingChangedMessage
  | TimelineChosenMessage
  | SaveNarrativeMessage
  | DeleteNarrativeMessage
  | OpenNarrativeFormMessage
  | NarrativeSavedMessage
  | SetNarrativeMessage
  | UndoAskedMessage
  | RedoAskedMessage
  | FixChosenMessage
  | ShowCoverageMessage
  | SourceChosenMessage
  | LinkChangedMessage
  | TakeAskedMessage
  | DismissAskedMessage
  | ReviewClearedMessage
  | ExportImageMessage
  | ImageRenderedMessage
  | LatestAskedMessage
  | ResolveAskedMessage
  | CutChosenMessage
  | ShowTmaMessage
  | TmaChosenMessage
  | TmaCreateMessage
  | TmaGuessMessage
  | TmaGuessedMessage
  | TmaPreviewMessage
  | TmaExcludeMessage
  | TmaSplitMessage
  | TmaTimeAskedMessage
  | TmaSelectMessage
  | TmaMenuMessage
  | TmaResolveMessage
  | TmaCutOffMessage
  | TmaPlotDrawnMessage
  | TmaPanesMessage
  | TmaMadeMessage
  | TmaSuggestMessage
  | TmaSuggestedMessage
  | ShowPlotsMessage
  | BrowserStateChangedMessage
  | PlotOpenAskedMessage
  | TagsAskedMessage
  | FavouriteAskedMessage
  | SketchAskedMessage
  | TagRenameAskedMessage
  | FocusAskedMessage
  | SetRunAskedMessage
  | SetRunCancelledMessage
  | ShowCrossPlotMessage
  | ResultSaveAskedMessage;
/**
 * Every webview message's kind. Each has one class below, which says what the message is for and which members it carries.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "WebviewMessageKindEnum".
 */
export type WebviewMessageKindEnum =
  | "ready"
  | "show_plot"
  | "set_selection"
  | "selection_changed"
  | "set_time"
  | "time_changed"
  | "set_viewport"
  | "viewport_changed"
  | "show_hidden"
  | "show_form"
  | "run_tool"
  | "cancel"
  | "form_busy"
  | "form_error"
  | "show_results"
  | "show_time"
  | "window_changed"
  | "context_changed"
  | "set_context"
  | "show_annotation_form"
  | "save_annotation"
  | "delete_annotation"
  | "edit_annotation"
  | "annotation_drawn"
  | "edit_track"
  | "show_fixes"
  | "show_tote"
  | "tote_changed"
  | "set_tote"
  | "show_timeline"
  | "narrative_on_map_changed"
  | "playing_changed"
  | "timeline_chosen"
  | "save_narrative"
  | "delete_narrative"
  | "open_narrative_form"
  | "narrative_saved"
  | "set_narrative"
  | "undo_asked"
  | "redo_asked"
  | "fix_chosen"
  | "show_coverage"
  | "source_chosen"
  | "link_changed"
  | "take_asked"
  | "dismiss_asked"
  | "review_cleared"
  | "export_image"
  | "image_rendered"
  | "latest_asked"
  | "resolve_asked"
  | "cut_chosen"
  | "show_tma"
  | "tma_chosen"
  | "tma_create"
  | "tma_guess"
  | "tma_guessed"
  | "tma_preview"
  | "tma_exclude"
  | "tma_split"
  | "tma_time_asked"
  | "tma_select"
  | "tma_menu"
  | "tma_resolve"
  | "tma_cut_off"
  | "tma_plot_drawn"
  | "tma_panes"
  | "tma_made"
  | "tma_suggest"
  | "tma_suggested"
  | "show_plots"
  | "browser_state_changed"
  | "plot_open_asked"
  | "tags_asked"
  | "favourite_asked"
  | "sketch_asked"
  | "tag_rename_asked"
  | "focus_asked"
  | "set_run_asked"
  | "set_run_cancelled"
  | "show_cross_plot"
  | "result_save_asked";

export interface DebriefSchemaDefinitions {}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AddAnnotationParams".
 */
export interface AddAnnotationParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  annotation: AnnotationAsked;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Who made a change; for software agents, which model (SUB-24).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AgentRef".
 */
export interface AgentRef {
  kind: AgentKindEnum;
  model?: string | null;
  name: string;
}
/**
 * An annotation as a request gives it: an AnnotationSpec, or, to change one, only the members that change; its positions numbers, or text in any notation the analyst types. Left open here: the catalogue reads it and says what is wrong in its own words.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationAsked".
 */
export interface AnnotationAsked {
  [k: string]: unknown;
}
/**
 * Where a plot's history stands: passed back with the next change, so a change made meanwhile elsewhere is never overwritten (SUB-28).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotBase".
 */
export interface PlotBase {
  /**
   * The current step.
   */
  current: number;
  /**
   * The content hash of the plot at that step.
   */
  plot_hash: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AddNarrativeParams".
 */
export interface AddNarrativeParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  entry: NarrativeSpec;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A narrative entry as the analyst describes it in a form, or an agent in a request (debrief/add_narrative, debrief/edit_narrative): made into a narrative feature as one recorded step (CAP-20).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeSpec".
 */
export interface NarrativeSpec {
  entry_type?: string | null;
  source?: string | null;
  text?: string | null;
  time?: string | null;
  track_id?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AddPlotFileParams".
 */
export interface AddPlotFileParams {
  agent: AgentRef;
  allow_newer_schema?: boolean | null;
  path: string;
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AddPlotFileReply".
 */
export interface AddPlotFileReply {
  item: string;
  /**
   * How many steps came with it, the step recording its arrival included.
   */
  steps: number;
  title: string;
}
/**
 * Ambiguous cuts resolved, or made ambiguous again, as the map, a menu or an agent asks (CAP-22): one recorded, undoable step (product owner, 24 Oct 2026). The cuts are those named, or else the cuts of the sensors named within a period (the time window, as the analyst sets it). Cuts with no ambiguous bearing are left as they are, and the step says how many.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AmbiguityResolution".
 */
export interface AmbiguityResolution {
  /**
   * With keep bearing or ambiguous_bearing: resolved cuts made ambiguous again in the same step, as a box drawn over their kept bearings with Select bearings on asks (product owner, 28 Oct 2026); one not resolved is left. Given (even empty), with other_cut_ids, the step is named for a box: "Kept 12 Towed array cuts to starboard and made 15 ambiguous again". Hidden cuts are left as they are.
   */
  clear_cut_ids?: string[] | null;
  /**
   * The cuts to resolve, by feature id. Or give sensor_ids, and perhaps a period.
   */
  cut_ids?: string[] | null;
  keep: AmbiguityKeepEnum;
  /**
   * With keep bearing or ambiguous_bearing: cuts kept on their other bearing in the same step, so one step keeps some cuts' first bearings and others' twins, as a box drawn over the Bearings plot with Select bearings on asks (product owner, 28 Oct 2026). A cut named here and in cut_ids was boxed on both sides: it is left as it is, and the step says so. Hidden cuts are left as they are.
   */
  other_cut_ids?: string[] | null;
  /**
   * The cuts whose times fall in it, ends included, of the sensors named.
   */
  period?: TimeRange | null;
  /**
   * Sensors whose cuts in the period are resolved; every cut of each, without a period.
   */
  sensor_ids?: string[] | null;
}
/**
 * A closed interval of time. Start shall not be after end.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimeRange".
 */
export interface TimeRange {
  end: string;
  start: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Angle".
 */
export interface Angle {
  unit: AngleUnitEnum;
  value: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AngleSeries".
 */
export interface AngleSeries {
  unit: AngleUnitEnum;
  values: number[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AngularRate".
 */
export interface AngularRate {
  unit: AngularRateUnitEnum;
  value: number;
}
/**
 * How an annotation is drawn: its line, its fill and its label. Data colours do not change with the theme (DEV-07). Widths and sizes are in screen pixels, so they are the same at every zoom.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationAppearance".
 */
export interface AnnotationAppearance {
  /**
   * Its line's colour, and a label's or a marker's dot. Lower-case hex RGB, for example "#c7820a". Label text is drawn in the theme's text colour, so it stays readable on any map.
   */
  colour?: string | null;
  /**
   * Colour inside an area, circle or ellipse. Lower-case hex RGB. Left out, the line's colour.
   */
  fill_colour?: string | null;
  /**
   * How opaque the fill of an area, circle or ellipse is, from 0 (none) to 1 (solid). Left out, 0.25 with a fill colour, or else a faint tint of 0.05, so what lies inside stays clear.
   */
  fill_opacity?: number | null;
  label_position?: LabelPositionEnum | null;
  /**
   * Height of its label's text in screen pixels.
   */
  label_size?: number | null;
  line_style?: LineStyleEnum | null;
  /**
   * Width of its line in screen pixels.
   */
  line_width?: number | null;
}
/**
 * An annotation as debrief/describe lists it, without its positions.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationDescribed".
 */
export interface AnnotationDescribed {
  hidden: boolean;
  id: string;
  name: string;
  style: AnnotationStyleEnum;
  text?: string | null;
}
/**
 * Map to host: the analyst finished drawing an annotation on the map (annotation, its name empty); open the annotation form with it, to name it and add it as one step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationDrawnMessage".
 */
export interface AnnotationDrawnMessage {
  /**
   * An annotation as the form describes it (show_annotation_form, save_annotation), as drawn on the map (annotation_drawn), or as changed on the map (edit_annotation).
   */
  annotation: AnnotationSpec;
  kind: "annotation_drawn";
}
/**
 * An annotation as the analyst describes it in a form, or an agent in a request: what is made into an annotation feature, recorded as one step in the plot's history (CAP-03, SUB-19). Positions are numbers here; forms read them in the analyst's notation and say what they mean.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationSpec".
 */
export interface AnnotationSpec {
  appearance?: AnnotationAppearance | null;
  name: string;
  orientation?: Angle | null;
  /**
   * @minItems 1
   */
  positions?: [[number, number], ...[number, number][]];
  radius?: Length | null;
  semi_major?: Length | null;
  semi_minor?: Length | null;
  shape: AnnotationShapeEnum;
  text?: string | null;
  time?: string | null;
  time_range?: TimeRange | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Length".
 */
export interface Length {
  unit: LengthUnitEnum;
  value: number;
}
/**
 * Shapes, labels and chart furniture as ordinary GeoJSON (CAP-03). An annotation with only a time has null geometry and shall give a time or a time range (CAP-04); chart furniture has null geometry and needs neither. A circle or an ellipse is a polygon approximating it, for other tools, with its centre and size as properties, which Debrief draws from.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationFeature".
 */
export interface AnnotationFeature {
  geometry?: PointGeometry | LineStringGeometry | PolygonGeometry | null;
  id: string;
  properties: AnnotationProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PointGeometry".
 */
export interface PointGeometry {
  /**
   * @minItems 2
   * @maxItems 2
   */
  coordinates: [number, number];
  type: PointTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LineStringGeometry".
 */
export interface LineStringGeometry {
  /**
   * @minItems 2
   */
  coordinates: [[number, number], [number, number], ...[number, number][]];
  type: LineStringTypeEnum;
}
/**
 * Linear rings; the first is the exterior. Each ring is closed (first position equals last).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PolygonGeometry".
 */
export interface PolygonGeometry {
  /**
   * @minItems 1
   */
  coordinates: [
    [[number, number], [number, number], [number, number], [number, number], ...[number, number][]],
    ...[[number, number], [number, number], [number, number], [number, number], ...[number, number][]][]
  ];
  type: PolygonTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "AnnotationProperties".
 */
export interface AnnotationProperties {
  /**
   * How it is drawn on the map. Left out, or any member of it left out, means Debrief's default for annotations. Content, like a track's colour: changing it is a recorded, undoable change (SUB-22).
   */
  appearance?: AnnotationAppearance | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  centre?: [number, number];
  /**
   * What chart furniture it is. Chart furniture has no geometry and needs no time.
   */
  furniture?: ChartFurnitureEnum | null;
  /**
   * Not drawn on the map. Still listed, and still selectable, in the outline. Content: hiding is a recorded, undoable change (SUB-22).
   */
  hidden?: boolean | null;
  kind: AnnotationKindEnum;
  name: string;
  /**
   * The direction of an ellipse's longer axis from its centre, true north, clockwise.
   */
  orientation?: Angle | null;
  provenance?: ProvRecord[] | null;
  /**
   * A circle's radius, along geodesics from its centre.
   */
  radius?: Length | null;
  /**
   * Half an ellipse's longer axis, along the geodesic from its centre.
   */
  semi_major?: Length | null;
  /**
   * Half an ellipse's shorter axis, along the geodesic from its centre.
   */
  semi_minor?: Length | null;
  /**
   * How it is drawn. Required for circles and ellipses; otherwise it may be left out and follows from the geometry.
   */
  shape?: AnnotationShapeEnum | null;
  style: AnnotationStyleEnum;
  text?: string | null;
  time?: string | null;
  time_range?: TimeRange | null;
}
/**
 * One recorded operation (SUB-18, SUB-19).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ProvRecord".
 */
export interface ProvRecord {
  agent: AgentRef;
  /**
   * Catalogue items the operation took data from, each at the revision it read (CAP-09 to CAP-12): PROV's wasDerivedFrom. A product whose provenance names an item at a revision it no longer has may need review (CAP-12).
   */
  drawn_from?: ItemRef[] | null;
  ended_at?: string | null;
  id: string;
  kind: ProvActivityKindEnum;
  /**
   * Free-text notes such as truncations or omitted content (EXT-14, EXT-15).
   */
  notes?: string[] | null;
  /**
   * Parameter values the operation ran with, so replay can repeat it (SUB-19).
   */
  parameters?: ParameterValue[] | null;
  /**
   * Random seed, for operations that use randomness (SUB-20).
   */
  seed?: number | null;
  /**
   * Ids of the features the operation was applied to, in selection order, so replay can repeat it (SUB-19).
   */
  selected?: string[] | null;
  started_at: string;
  tool?: ToolRef | null;
  used?: SourceRef[] | null;
}
/**
 * A catalogue item an operation took data from, at one revision (CAP-09 to CAP-12). Items are named by their catalogue's own id (the catalog.json id, not the analyst's name for the folder) and their item id, so the reference means the same on every analyst's machine.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ItemRef".
 */
export interface ItemRef {
  /**
   * The id in the item's catalog.json.
   */
  catalogue: string;
  /**
   * The item's id in that catalogue.
   */
  item: string;
  /**
   * The item's revision when it was read: the content hash of its plot (its whole-plot details included), so any recorded change to the item, of data or details, is a new revision.
   */
  revision: string;
  /**
   * The item's title when it was read, to name it if it has gone.
   */
  title?: string | null;
}
/**
 * A tool parameter value as supplied or recorded (TL-07, SUB-19). Scalars, or a quantity with its unit.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ParameterValue".
 */
export interface ParameterValue {
  name: string;
  value: number | string | boolean | Length | Speed | Angle | Duration | AngularRate;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Speed".
 */
export interface Speed {
  unit: SpeedUnitEnum;
  value: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Duration".
 */
export interface Duration {
  unit: DurationUnitEnum;
  value: number;
}
/**
 * The tool and version that performed an operation (SUB-24).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolRef".
 */
export interface ToolRef {
  name: string;
  version: string;
}
/**
 * An immutable source file read by an operation (SUB-10, SUB-11).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SourceRef".
 */
export interface SourceRef {
  content_hash: string;
  href: string;
}
/**
 * An area of the map, in WGS84 degrees: the area filter (BRW-13).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserArea".
 */
export interface BrowserArea {
  east: number;
  north: number;
  south: number;
  west: number;
}
/**
 * A catalogue as the browser lists it, or names it with why it cannot be read (BRW-04).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserCatalogue".
 */
export interface BrowserCatalogue {
  /**
   * The id in its catalog.json; none when it cannot be read.
   */
  catalogue?: string | null;
  /**
   * Why it cannot be read, for the analyst.
   */
  problem?: string | null;
  /**
   * Its plots cannot be tagged (BRW-21, CON-10).
   */
  read_only?: boolean | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  title: string;
}
/**
 * The period filter, either end open.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserPeriod".
 */
export interface BrowserPeriod {
  end?: string | null;
  start?: string | null;
}
/**
 * One plot, one row of the list (BRW-06), read from its STAC item alone (BRW-15).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserPlot".
 */
export interface BrowserPlot {
  /**
   * [west, south, east, north] in WGS84 degrees: its outline on the map (BRW-07).
   */
  bbox?: number[] | null;
  end?: string | null;
  /**
   * One of the analyst's favourites (BRW-23).
   */
  favourite?: boolean | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * A saved result's: how many plots it came from (CAP-26).
   */
  parents?: number | null;
  /**
   * Its tracks' names, and any participants its item lists.
   */
  platforms?: string[] | null;
  /**
   * A saved cross-plot result, not a plot: opening it shows its tables (CAP-26).
   */
  result?: boolean | null;
  start?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  tags?: string[] | null;
  tags_changed?: TagsChanged | null;
  title: string;
  /**
   * Its run variables, as its item keeps them (CAP-39): a column each in the list, and a filter (BRW-43, BRW-44).
   */
  variables?: RunVariable[] | null;
}
/**
 * Who last changed an item's tags, and when (BRW-42).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TagsChanged".
 */
export interface TagsChanged {
  at: string;
  /**
   * Who changed them: the agent's name.
   */
  by: string;
}
/**
 * One variable of a simulation run (CAP-39): its name and its value, a number when the source's value reads as one, text otherwise. Exactly one of number and text is given.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RunVariable".
 */
export interface RunVariable {
  /**
   * As the source names it, 1 to 40 characters, no spaces at either end.
   */
  name: string;
  number?: number | null;
  /**
   * The value as text, 1 character or more, no spaces at either end.
   */
  text?: string | null;
}
/**
 * The analyst's view of the browser: its filters, sort and layout (BRW-16). View state, kept by the host for the workspace and restored when the pane opens again, never written to a catalogue.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserState".
 */
export interface BrowserState {
  /**
   * Only plots whose outline meets this area: the map's view while Filter to map view is on (BRW-13).
   */
  area?: BrowserArea | null;
  descending?: boolean | null;
  favourites_only?: boolean | null;
  /**
   * The filter panel folded to its strip; open by default (BRW-16).
   */
  filters_folded?: boolean | null;
  /**
   * Only plots, or only saved results (CAP-26).
   */
  kinds?: ItemKindEnum[] | null;
  /**
   * Filter to map view is on: panning and zooming set the area (BRW-13).
   */
  map_filter?: boolean | null;
  /**
   * The map folded away (a narrow pane).
   */
  map_folded?: boolean | null;
  period?: BrowserPeriod | null;
  /**
   * Only plots with any of these platforms (BRW-12).
   */
  platforms?: string[] | null;
  sort?: BrowserSortEnum | null;
  /**
   * The run variable sorted by, when sort is variable (BRW-43).
   */
  sort_variable?: string | null;
  /**
   * Only plots of these stores.
   */
  stores?: string[] | null;
  /**
   * Only plots holding any of these tags, ignoring case.
   */
  tags?: string[] | null;
  /**
   * Search: titles, track names and tags (BRW-10).
   */
  text?: string | null;
  /**
   * Only plots holding each of these variables at one of its values (BRW-44).
   */
  variables?: BrowserVariableFilter[] | null;
}
/**
 * The run-variable filter for one variable (BRW-44): plots holding the variable at any of these values. Numbers are written as the list shows them; text matches ignoring case.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserVariableFilter".
 */
export interface BrowserVariableFilter {
  /**
   * The variable, as first spelt; matched ignoring case.
   */
  name: string;
  values: string[];
}
/**
 * Plot browser to host: the analyst's view changed (browser_state), for the host to keep for the workspace and give back when the pane opens again (BRW-16). Never written to a catalogue.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserStateChangedMessage".
 */
export interface BrowserStateChangedMessage {
  /**
   * The analyst's view of the Plot browser, its filters, sort and layout (BRW-16).
   */
  browser_state: BrowserState;
  kind: "browser_state_changed";
}
/**
 * Every plot the browser shows, and what it says of them.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "BrowserView".
 */
export interface BrowserView {
  catalogues: BrowserCatalogue[];
  /**
   * How many favourites name a plot that can no longer be found (BRW-24).
   */
  missing_favourites?: number | null;
  /**
   * What the host says of where tags and favourites are kept, such as the web demo's: only for this tab (BRW-32).
   */
  note?: string | null;
  /**
   * The plot open in the plot editor (BRW-09).
   */
  open?: PlotInStore | null;
  plots: BrowserPlot[];
  /**
   * The catalogues are still being read.
   */
  starting?: boolean | null;
}
/**
 * A plot, by the store it is in and its item id.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotInStore".
 */
export interface PlotInStore {
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Form to host: close without running.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CancelMessage".
 */
export interface CancelMessage {
  kind: "cancel";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ClearReviewFlagParams".
 */
export interface ClearReviewFlagParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * The analyst's answers to collation's marks, each for one revision of an item, so a later revision is marked again.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CollationView".
 */
export interface CollationView {
  /**
   * Items marked as new data for this plot that the analyst set aside (Not now), at the revision then (CAP-10).
   */
  dismissed?: ItemRevision[] | null;
  /**
   * Revised items this plot drew from that the analyst reviewed it against, clearing its review flag, at the revision reviewed (CAP-12).
   */
  reviewed?: ItemRevision[] | null;
}
/**
 * One revision of a catalogue item; for an answer the analyst gave (Not now, Reviewed), who gave it and when, a light audit trail kept in the island (decision, product owner, 16 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ItemRevision".
 */
export interface ItemRevision {
  /**
   * When the answer was given.
   */
  at?: string | null;
  /**
   * Who gave the answer: the agent's name.
   */
  by?: string | null;
  catalogue: string;
  item: string;
  revision: string;
}
/**
 * Time controller to host: the analyst chose how tracks outside the window are drawn; save it in the plot (context_tracks).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ContextChangedMessage".
 */
export interface ContextChangedMessage {
  /**
   * How tracks outside the time window are drawn (CAP-29).
   */
  context_tracks: ContextTracksEnum;
  kind: "context_changed";
}
/**
 * A catalogue item in the folder tree the plot draws from.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageItem".
 */
export interface CoverageItem {
  catalogue: string;
  created?: string | null;
  end?: string | null;
  item: string;
  /**
   * Marked as new data for the plot (CAP-10).
   */
  new_data?: NewDataMark | null;
  /**
   * The plot took data from this item at a revision it no longer has (CAP-12).
   */
  revised?: boolean | null;
  revision?: string | null;
  role: CoverageItemRoleEnum;
  start?: string | null;
  title: string;
  tracks?: TrackCoverage[] | null;
}
/**
 * Why an item is marked as new data for a plot (CAP-10): it came in after the plot, through Debrief's import, within the folder tree the plot draws from, and has data for the plot's platforms or within its period; the plot has not taken it or set it aside at this revision.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NewDataMark".
 */
export interface NewDataMark {
  /**
   * What the mark says, for its tooltip and screen readers.
   */
  note: string;
  /**
   * The plot's tracks it has data for.
   */
  platforms?: string[] | null;
  revision: string;
  /**
   * It has data within the plot's period.
   */
  within_period?: boolean | null;
}
/**
 * The periods one track of an item has data for (CAP-05, CAP-08): from its first fix to its last, broken at each gap (a time between two fixes more than ten times the track's median time between fixes, and more than five minutes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackCoverage".
 */
export interface TrackCoverage {
  fixes: number;
  name: string;
  spans: TimeRange[];
  /**
   * The track's feature id.
   */
  track: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageParams".
 */
export interface CoverageParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A period in which the same sources have data for a platform.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoveragePeriod".
 */
export interface CoveragePeriod {
  /**
   * The source supplying the period; left out where the plot has none of its data yet.
   */
  chosen?: number | null;
  end: string;
  /**
   * The platform's sources with data throughout the period, by their place in its list.
   */
  sources: number[];
  start: string;
}
/**
 * One of the plot's tracks, and every source of data for its platform.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoveragePlatform".
 */
export interface CoveragePlatform {
  colour?: string | null;
  name: string;
  /**
   * The track's time cut where the sources with data change, in time order: each with the sources that have data then and the one that supplies it.
   */
  periods: CoveragePeriod[];
  /**
   * The plot's own data first, then items' tracks linked or proposed.
   */
  sources: CoverageSource[];
  /**
   * The track's feature id in the plot.
   */
  track: string;
}
/**
 * A track in a catalogue item with data for the platform.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageSource".
 */
export interface CoverageSource {
  catalogue: string;
  fixes: number;
  item: string;
  link: CoverageLinkEnum;
  /**
   * The track's name in that item.
   */
  name: string;
  /**
   * The plot took data from this item at a revision it no longer has.
   */
  revised?: boolean | null;
  spans: TimeRange[];
  /**
   * The item's title.
   */
  title: string;
  track: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageReply".
 */
export interface CoverageReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  coverage: CoverageReport;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
}
/**
 * Coverage for one plot (CAP-08, CAP-09): its platforms with every source of data for each, the items in the folder tree it draws from with their marks, and whether the plot itself may need review.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CoverageReport".
 */
export interface CoverageReport {
  /**
   * The plot's catalogue, by its own id.
   */
  catalogue: string;
  /**
   * The latest time any source shown has data.
   */
  end?: string | null;
  /**
   * The plot's item id.
   */
  item: string;
  items: CoverageItem[];
  /**
   * Anything the analyst should know about what is shown.
   */
  note?: string | null;
  platforms: CoveragePlatform[];
  /**
   * The plot drew from items since revised, so it may need review (CAP-12).
   */
  review?: ReviewFlag | null;
  /**
   * The earliest time any source shown has data.
   */
  start?: string | null;
  title: string;
}
/**
 * A product that drew from catalogue items since revised, so may need review (CAP-12), until the analyst clears it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ReviewFlag".
 */
export interface ReviewFlag {
  catalogue: string;
  item: string;
  /**
   * What the flag says, for its tooltip and screen readers.
   */
  note: string;
  /**
   * Each item revised since the product took data from it, at its revision now.
   */
  revised: ItemRef[];
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CreateCatalogueParams".
 */
export interface CreateCatalogueParams {
  /**
   * An empty folder, or one holding a catalogue.
   */
  location: string;
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CreateCatalogueReply".
 */
export interface CreateCatalogueReply {
  /**
   * The new store's id.
   */
  store: string;
}
/**
 * A tool's results across a set of plots, gathered into one, with every plot of the set and what became of it (CAP-26, CAP-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CrossPlotResult".
 */
export interface CrossPlotResult {
  agent: AgentRef;
  ended: string;
  parameters: ParameterValue[];
  /**
   * Every plot of the set, in the order given, without its result.
   */
  plots: CrossPlotRun[];
  started: string;
  tables: CrossPlotTable[];
  /**
   * The tool's name.
   */
  tool: string;
  tool_title: string;
  tool_version: string;
  /**
   * The tracks the tool worked on in every plot, by name, in the order given.
   */
  track_names: string[];
}
/**
 * One plot of a cross-plot run, and what became of it (CAP-27). A plot that contributed has its content hash as it was read, and its result while the run's results are being gathered.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CrossPlotRun".
 */
export interface CrossPlotRun {
  /**
   * The plot's content hash when the tool read it (SUB-19).
   */
  content_hash?: string | null;
  /**
   * The plot's id.
   */
  item: string;
  outcome: CrossPlotOutcomeEnum;
  /**
   * Why it was skipped or failed, for the analyst.
   */
  reason?: string | null;
  /**
   * The tool's result on this plot; left out of a gathered result's provenance.
   */
  result?: ToolResult | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  /**
   * The plot's title, as its row names it.
   */
  title?: string | null;
  /**
   * The plot's run variables, from its item (CAP-39, CAP-40).
   */
  variables?: RunVariable[] | null;
}
/**
 * What a tool run returns (TL-11). Any combination of parts may be present.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolResult".
 */
export interface ToolResult {
  deleted_feature_ids?: string[] | null;
  modified_features?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
      )[]
    | null;
  named_sets?: NamedSet[] | null;
  new_features?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
      )[]
    | null;
  non_spatial?: NonSpatialResult[] | null;
  state_change?: SharedStateChange | null;
}
/**
 * A platform track. Per-position values are parallel arrays matching the geometry.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackFeature".
 */
export interface TrackFeature {
  geometry: LineStringGeometry;
  id: string;
  properties: TrackProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackProperties".
 */
export interface TrackProperties {
  /**
   * How often a chevron on the line shows the track's direction of travel (CAP-32): aligned and bounded as label_interval. Left out, Debrief's default: a few along the track in the time window.
   */
  arrow_interval?: Duration | FixIntervalOffEnum | null;
  /**
   * Course over ground at each position, true north, clockwise.
   */
  courses?: AngleSeries | null;
  /**
   * Depth below the sea surface at each position, positive down. Absent where depth is not known.
   */
  depths?: LengthSeries | null;
  /**
   * Fixes with a colour, a label or a comment of their own, or always showing their time label or symbol, in time order, each found by its time (CAP-01, EXT-14). Most fixes have none, so only marked fixes are listed. Content: each change is a recorded, undoable step (SUB-22).
   */
  fix_marks?: FixMark[] | null;
  /**
   * Not drawn on the map. Still listed, and still selectable, in the outline. Content: hiding is a recorded, undoable change (SUB-22).
   */
  hidden?: boolean | null;
  kind: TrackKindEnum;
  /**
   * How often the track is labelled with the time (CAP-32): at each whole multiple of this interval of UTC (every 10 min is 0900, 0910, 0920...), as legacy Debrief aligns them, from 1 second to 24 hours; at every fix ("all"); or off. Left out, Debrief's default: none. Presentation content: each change is a recorded, undoable step, like colour (SUB-22).
   */
  label_interval?: Duration | FixIntervalOffEnum | FixIntervalAllEnum | null;
  /**
   * A track plotted by dead reckoning: its courses as logged, one per fix, as they were when it was plotted so. On a DR track the courses and speeds are what edits change (decision, product owner, 14 Oct 2026), so these tell what was changed while plotted by dead reckoning, and plotting it over the ground again puts them back.
   */
  logged_courses?: AngleSeries | null;
  /**
   * A track plotted by dead reckoning: its positions as logged, over the ground, one per fix, so plotting it over the ground again puts them back. Left out for a legacy plot's DR leg, which saved only the positions it worked out.
   */
  logged_positions?: LineStringGeometry | null;
  /**
   * A track plotted by dead reckoning: its speeds as logged, one per fix, as they were when it was plotted so; see logged_courses.
   */
  logged_speeds?: SpeedSeries | null;
  name: string;
  platform_class?: string | null;
  /**
   * Tracks in other catalogue items the analyst confirmed, or linked by hand, as this track's platform (CAP-09; decision, product owner, 16 Oct 2026). Tracks whose names match this one's, ignoring case and spaces, are proposed until confirmed or refused. Each change is a recorded, undoable step.
   */
  platform_links?: SourceTrackRef[] | null;
  /**
   * Tracks in other catalogue items whose names match this one's but which the analyst said are another platform: no longer proposed.
   */
  platform_unlinks?: SourceTrackRef[] | null;
  /**
   * How the track is plotted: over the ground (otg, as logged; also when left out) or by dead reckoning (dr), chosen as it was imported and changed as a recorded, undoable step (CAP-01, SUB-22). The geometry is always the positions as plotted, so other GeoJSON tools draw what Debrief draws.
   */
  plotting_mode?: PlottingModeEnum | null;
  /**
   * Feature-level provenance where needed (SUB-18).
   */
  provenance?: ProvRecord[] | null;
  /**
   * Speed over ground at each position.
   */
  speeds?: SpeedSeries | null;
  style?: TrackStyle | null;
  /**
   * Which catalogue item supplies each period of the track (CAP-09): where two items have data for the platform over the same period, the analyst chooses which supplies it, and the track is stitched from the chosen periods. In time order, not overlapping, each from its first fix to its last. Left out, the plot itself supplies the whole track, as imported. Content: each change is a recorded, undoable step (SUB-22), naming the items and periods.
   */
  supplies?: TrackSupply[] | null;
  /**
   * How often a small symbol in the track's colour marks where it was (CAP-32): aligned and bounded as label_interval, or at every fix ("all"). Left out, none.
   */
  symbol_interval?: Duration | FixIntervalOffEnum | FixIntervalAllEnum | null;
  /**
   * One per position, non-decreasing.
   */
  times: string[];
  /**
   * The track is a TMA solution of a contact, rooted in a period of bearing cuts (CAP-21; product owner, 24 Oct 2026). Otherwise an ordinary track, plotted by dead reckoning, so every track operation works on it unchanged; this says which cuts its bearing residuals are worked out against, its legs, and the cuts left out of its RMS error. Content: each change is a recorded, undoable step (SUB-22).
   */
  tma?: TmaSolution | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LengthSeries".
 */
export interface LengthSeries {
  unit: LengthUnitEnum;
  values: number[];
}
/**
 * One fix of a track marked by the analyst, or by a legacy plot: drawn in a colour of its own, labelled on the map, carrying a comment, or always showing its time label or symbol. Found by its time, not its place in the track, so a mark stays with its fix when fixes before it are removed, the track is split or merged, or it is moved, rotated, sheared, stretched or smoothed. Where two fixes share a time, the mark is the first's.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FixMark".
 */
export interface FixMark {
  /**
   * The fix's own colour, lower-case hex RGB: its marker and the line from it to the next fix are drawn in it.
   */
  colour?: string | null;
  /**
   * Free text about the fix, shown when the analyst points at it and in the Timeline.
   */
  comment?: string | null;
  /**
   * Text drawn on the map beside the fix.
   */
  label?: string | null;
  /**
   * The fix always shows its time label, as the track's label_interval draws them, whatever that interval is and at any zoom (CAP-32; decision, product owner, 15 Oct 2026: force on only, so true when given). Never drawn twice where the interval falls on the same time.
   */
  show_label?: boolean | null;
  /**
   * The fix always shows its symbol, as the track's symbol_interval draws them, whatever that interval is and at any zoom (CAP-32); true when given.
   */
  show_symbol?: boolean | null;
  /**
   * The time of the fix marked; one of the track's times.
   */
  time: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SpeedSeries".
 */
export interface SpeedSeries {
  unit: SpeedUnitEnum;
  values: number[];
}
/**
 * A track in a catalogue item, as collation names it (CAP-08, CAP-09): the item by its catalogue's own id and its item id, the track by its feature id there, and its name when last read, to show if the item has gone.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SourceTrackRef".
 */
export interface SourceTrackRef {
  /**
   * The id in the item's catalog.json.
   */
  catalogue: string;
  item: string;
  name: string;
  /**
   * The track's feature id in that item.
   */
  track: string;
}
/**
 * How a track is drawn. Data colours do not change with the theme (DEV-07). Colour is content: the analyst changing it (blue friendly to red enemy, say) is a recorded, undoable change (SUB-22).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackStyle".
 */
export interface TrackStyle {
  /**
   * Lower-case hex RGB, for example "#e01c3e".
   */
  colour: string;
  /**
   * The REP symbology code the colour came from, such as "@C", kept for export.
   */
  legacy_symbology?: string | null;
}
/**
 * One period of a track and the catalogue item that supplies it (CAP-09): the fixes from start to end, ends included, are that item's track's (the plot's own, where it names the plot itself).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackSupply".
 */
export interface TrackSupply {
  /**
   * The id in the item's catalog.json.
   */
  catalogue: string;
  end: string;
  item: string;
  /**
   * The item's revision when the period was taken from it; left out where the plot supplies it itself.
   */
  revision?: string | null;
  start: string;
  /**
   * The item's title when the period was taken from it.
   */
  title: string;
  /**
   * The supplying track's feature id in that item.
   */
  track: string;
}
/**
 * What makes a track a TMA solution (CAP-21; product owner, 24 Oct 2026): the contact it is a solution of, and the period of bearing cuts it is rooted in, named by the cuts' ids (a sensor's id changes when its track is split; a cut's does not). Its residuals are each rooted cut's bearing less the bearing from where the cut was taken (its origin) to where the solution was at the cut's time. Its legs start at leg_starts: each is dragged on its own, the later ones following on by dead reckoning, so they stay joined.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSolution".
 */
export interface TmaSolution {
  /**
   * The contact the solution is of, as the analyst names it, such as "Contact 1".
   */
  contact: string;
  /**
   * The cuts it is rooted in, by feature id, in time order: every cut of the rooted period on the sensors chosen. Its fixes fall at their times when Debrief makes it. A legacy solution whose sensor the plot does not have has none, and the import says so.
   */
  cut_ids: string[];
  /**
   * Rooted cuts the analyst left out of the RMS error, such as wild bearings (product owner, 24 Oct 2026): still listed and drawn in the bearing view, not counted. Each change is one step.
   */
  excluded_cut_ids?: string[] | null;
  /**
   * When each leg after the first starts, in time order: the solution split into legs (product owner, 24 Oct 2026). A fix exactly at a time starts the later leg, as a split does. Left out, one leg.
   */
  leg_starts?: string[] | null;
  /**
   * The period of bearings it is rooted in, ends included.
   */
  period: TimeRange;
  /**
   * The sensors whose cuts it was rooted in when it was made, as their ids were then: what the analyst chose. The cuts themselves are in cut_ids.
   */
  sensor_ids: string[];
}
/**
 * A set of sensor observations, such as weeks of bearings, held as an opaque payload (CON-02, NFR-06). Geometry is null; positions come from the host track at each observation time.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorObservationsFeature".
 */
export interface SensorObservationsFeature {
  /**
   * Always null.
   */
  geometry?: PointGeometry | null;
  id: string;
  properties: SensorObservationsProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorObservationsProperties".
 */
export interface SensorObservationsProperties {
  /**
   * Not drawn on the map. Still listed, and still selectable, in the outline. Content: hiding is a recorded, undoable change (SUB-22).
   */
  hidden?: boolean | null;
  /**
   * The track carrying the sensor.
   */
  host_track_id: string;
  kind: SensorObservationsKindEnum;
  name: string;
  observation_count: number;
  observation_type: ObservationTypeEnum;
  payload: PayloadRef;
  provenance?: ProvRecord[] | null;
  sensor_name: string;
  time_range: TimeRange;
}
/**
 * Envelope for data LinkML expresses badly (CON-02): the payload's format, a versioned reference to its inner schema, units, CRS and time reference.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PayloadRef".
 */
export interface PayloadRef {
  columns: PayloadColumn[];
  content_hash: string;
  /**
   * Coordinate reference system of any positions in the payload.
   */
  crs: string;
  format: PayloadFormatEnum;
  /**
   * Path relative to the referencing file.
   */
  href: string;
  inner_schema: InnerSchemaRef;
  /**
   * Time scale of any times in the payload. Always UTC (SUB-01).
   */
  time_reference: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PayloadColumn".
 */
export interface PayloadColumn {
  name: string;
  quantity_kind?: QuantityKindEnum | null;
  /**
   * UCUM unit code, required when quantity_kind is given.
   */
  unit?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "InnerSchemaRef".
 */
export interface InnerSchemaRef {
  name: string;
  version: string;
}
/**
 * A sensor carried by a track (CAP-22): a bow sonar, a towed array, the bearings read from a narrative. Its cuts are features of their own (SensorCutFeature), each naming it, so resolving one cut, or the cuts of a period, is one small recorded step (SUB-19), as each narrative entry is a feature of its own. Geometry is null: a cut is drawn from where the host track was at its time, so a track edited (moved, sheared, plotted by dead reckoning) carries its cuts with it, and a TMA solution (CAP-21) can be rooted in the cuts' times.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorFeature".
 */
export interface SensorFeature {
  /**
   * Always null.
   */
  geometry?: PointGeometry | null;
  id: string;
  properties: SensorProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorProperties".
 */
export interface SensorProperties {
  /**
   * How the array follows the ship: back along its past track (worm in the hole, the default, as legacy's) or straight astern (plain). Only with array_offset.
   */
  array_mode?: ArrayModeEnum | null;
  /**
   * How far astern of the ship the sensor is (a towed array), so its cuts are drawn, and port and starboard told, from the array's position, not the ship's (product owner, 24 Oct 2026). Left out, the sensor is at the ship. Set by the analyst as a recorded, undoable step, or read from a legacy plot (its Offset, astern).
   */
  array_offset?: Length | null;
  /**
   * The colour its cuts are drawn in, lower-case hex RGB, unless a cut has its own. Content, like a track's colour: each change is a recorded, undoable step (SUB-22).
   */
  colour: string;
  /**
   * None of its cuts drawn on the map. Still listed, and still selectable, in the outline, under its track. Content: hiding is a recorded, undoable change (SUB-22).
   */
  hidden?: boolean | null;
  /**
   * The track carrying the sensor (ownship): its cuts are drawn from that track's position at each cut's time (or its array's, astern). A track split: the cuts from the split on go with the second part, as a sensor of its own (a new id) where the sensor had cuts before it too; cuts between the parts' fixes keep the position they were drawn from. Tracks merged: sensors of one name are one again, the merged track's.
   */
  host_track_id: string;
  kind: SensorKindEnum;
  /**
   * The REP symbology code its colour came from, such as "@A", kept for export.
   */
  legacy_symbology?: string | null;
  /**
   * The sensor's name, as its source gives it, such as "Towed array" or "2087".
   */
  name: string;
  provenance?: ProvRecord[] | null;
}
/**
 * One cut of a sensor (CAP-22): a bearing from the host track at a time, perhaps with the ambiguous bearing a towed array cannot tell it from, and which of the two the analyst kept. Geometry is null: the cut is drawn from the host track's position at its time (as the map places tracks, along the geodesic between fixes), or from the position recorded with it, along the geodesic at its bearing to its range, or else past the edge of the map's view (twice the view's larger side, at most 5 degrees of arc, 300 nmi, as legacy Debrief draws it). Frequency is never imported (CAP-22, EXT-03). A bearing error is not held yet: no legacy format defines what one means (product owner, 24 Oct 2026); an optional bearing_error here is the way to add it, and wedges with it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorCutFeature".
 */
export interface SensorCutFeature {
  /**
   * Always null.
   */
  geometry?: PointGeometry | null;
  id: string;
  properties: SensorCutProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorCutProperties".
 */
export interface SensorCutProperties {
  /**
   * A towed array's ambiguous bearing: the mirror image of bearing about the array, on the other side of the host's course. Left out for a cut that was never ambiguous.
   */
  ambiguous_bearing?: Angle | null;
  /**
   * The bearing to the target, true, clockwise from north, from 0 up to 360 degrees.
   */
  bearing: Angle;
  /**
   * The bearing accuracy a ;SENSOR3: line gives, kept exactly as written: no format says what it means (a standard deviation, a half-width), so it is not drawn (product owner, 24 Oct 2026).
   */
  bearing_accuracy?: string | null;
  /**
   * The cut's own colour, lower-case hex RGB; left out, its sensor's, as legacy Debrief lets a cut take its sensor's colour.
   */
  colour?: string | null;
  /**
   * Free text about the cut.
   */
  comment?: string | null;
  /**
   * The course, true, the cut's port and starboard are told by, pinned with a derived origin when its track was split (the course logged where the sensor was then). Left out, the host's logged course at the cut's time. Only with origin.
   */
  course?: Angle | null;
  /**
   * Not drawn on the map. Content, like hiding any feature (SUB-22).
   */
  hidden?: boolean | null;
  kind: SensorCutKindEnum;
  /**
   * Text the source gives the cut, such as legacy Debrief's label.
   */
  label?: string | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  origin?: [number, number];
  /**
   * True where origin is not recorded by the source but derived by Debrief: where the sensor (its array astern, if it has one) was before its track was split, pinned so the cut is drawn, and its side told, as before (round 3 review, 24 Oct 2026). A TMA residual can tell a recorded origin from a derived one by it. Only with origin.
   */
  origin_derived?: boolean | null;
  /**
   * How far the target was, where the source says: the cut is drawn to that range. Left out, drawn past the edge of the view. A range of 0 (a ;SENSOR2: or ;SENSOR3: line's, as legacy read it) is drawn as a point where the cut was taken, as legacy drew it.
   */
  range?: Length | null;
  /**
   * Which of the two bearings the analyst kept, for a cut with an ambiguous bearing; left out while it is unresolved, when both are drawn. Each resolution, of one cut or of every cut in a period, is one recorded, undoable step with provenance (product owner, 24 Oct 2026), and can be undone or reset to ambiguous.
   */
  resolved?: SensorCutKeptEnum | null;
  /**
   * The sensor the cut is from, a sensor feature in the plot.
   */
  sensor_id: string;
  /**
   * When the cut was taken, to the millisecond, Zulu (SUB-01).
   */
  time: string;
}
/**
 * One narrative entry (CAP-19, CAP-20, EXT-14): what a platform, a person or a document logged at a time. A feature of its own with null geometry, as a time-only annotation is, so other GeoJSON tools read it, and each entry added, changed or deleted is one small recorded, undoable step (SUB-19). Every narrative feature in a plot together makes the plot's narrative: one combined Zulu time axis, however many sources it came from, in the order narrative_order gives (time; then source, ignoring case; then the plot's order, so a log's own order at one time is kept).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeFeature".
 */
export interface NarrativeFeature {
  /**
   * Always null.
   */
  geometry?: PointGeometry | null;
  id: string;
  properties: NarrativeProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeProperties".
 */
export interface NarrativeProperties {
  /**
   * What kind of entry, in the source's own words, such as legacy Debrief's GenComment, Posn, CSD or FCS. Free text: each source has its own types. Left out where the source gives none.
   */
  entry_type?: string | null;
  kind: NarrativeKindEnum;
  provenance?: ProvRecord[] | null;
  /**
   * Who wrote it: the platform, person or document whose log it is (legacy Debrief's track name on an entry), such as "BLUE ONE".
   */
  source: string;
  /**
   * What was logged. May run to several lines.
   */
  text: string;
  /**
   * When it was logged, to the millisecond, Zulu (SUB-01).
   */
  time: string;
  /**
   * The track the entry belongs to, where one is known: by default the track named as its source. A track since deleted leaves the link, which is then ignored.
   */
  track_id?: string | null;
}
/**
 * A saved, reusable selection (TL-11).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NamedSet".
 */
export interface NamedSet {
  feature_ids: string[];
  id: string;
  name: string;
}
/**
 * A number, table or graph (TL-13), held column by column. A number is one column with one value; a graph plots its first column against the rest.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NonSpatialResult".
 */
export interface NonSpatialResult {
  columns: ResultColumn[];
  presentation: ResultPresentationEnum;
  title: string;
}
/**
 * One column; exactly one of numbers or strings is given.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ResultColumn".
 */
export interface ResultColumn {
  name: string;
  numbers?: number[] | null;
  quantity_kind?: QuantityKindEnum | null;
  strings?: string[] | null;
  /**
   * UCUM unit code, required when quantity_kind is given.
   */
  unit?: string | null;
}
/**
 * A change to some or all of shared state, as set by a view or returned by a tool (TL-10, TL-11).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SharedStateChange".
 */
export interface SharedStateChange {
  /**
   * From a tool whose purpose is to set the time window: save time's range as the plot's window. Honoured only when the analyst ran the tool by hand on this plot; otherwise, and without it, a range beyond the saved window is shown, never saved (CAP-28). Needs time.
   */
  save_window?: boolean | null;
  selection?: Selection | null;
  time?: TimeState | null;
  viewport?: Viewport | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Selection".
 */
export interface Selection {
  feature_ids: string[];
  /**
   * Href of the plot the selection belongs to.
   */
  plot: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimeState".
 */
export interface TimeState {
  current: string;
  range: TimeRange;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Viewport".
 */
export interface Viewport {
  /**
   * @minItems 4
   * @maxItems 4
   */
  bbox: [number, number, number, number];
}
/**
 * One of the tool's tables, gathered from every plot that contributed: a Plot column first, naming each row's plot, and the plot itself for each row, so an outlier leads to the plot that produced it (CAP-30).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CrossPlotTable".
 */
export interface CrossPlotTable {
  /**
   * Each row's plot, in the table's order.
   */
  plots: PlotInStore[];
  table: NonSpatialResult;
}
/**
 * Map to host: the analyst asked for a cut's menu (feature_id, the cut), by right-clicking it or pressing and holding it on a touch screen: keep port, keep starboard, ambiguous again, or select it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CutChosenMessage".
 */
export interface CutChosenMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "cut_chosen";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "CutsParams".
 */
export interface CutsParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  cut_ids: string[];
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * The unit of analysis (SUB-05), stored as an asset of a STAC item.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DebriefFeatureCollection".
 */
export interface DebriefFeatureCollection {
  features: (
    | TrackFeature
    | AnnotationFeature
    | SensorObservationsFeature
    | SensorFeature
    | SensorCutFeature
    | NarrativeFeature
    | PlotFeature
  )[];
  /**
   * The plot's whole history: every step, with its provenance and whether it is applied, undone or abandoned, and the current step (SUB-19, SUB-21, decision 13 Oct). A GeoJSON foreign member, so other tools still read the file as GeoJSON. Not content: left out of every content hash. Last in the file. A plot sent to a view or a tool never carries it.
   */
  history?: PlotHistory | null;
  named_sets?: NamedSet[] | null;
  provenance: ProvRecord[];
  schema_version: string;
  type: FeatureCollectionTypeEnum;
}
/**
 * The whole plot: its own details, and its view (the island). At most one per plot. Geometry is always null, so the plot file stays plain GeoJSON for other tools.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotFeature".
 */
export interface PlotFeature {
  /**
   * Always null.
   */
  geometry?: PointGeometry | null;
  id: string;
  properties: PlotProperties;
  type: FeatureTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotProperties".
 */
export interface PlotProperties {
  /**
   * What the plot is for. Content.
   */
  description?: string | null;
  kind: PlotKindEnum;
  /**
   * The plot's title. Content, like everything outside view.
   */
  title?: string | null;
  /**
   * The island: how the plot is being viewed. Outside the plot's history (see the module description). Kept last, so it is easy to find and strip.
   */
  view?: PlotView | null;
}
/**
 * View state saved in the plot file: not content, so not undoable and not recorded in provenance (SUB-22). Two people changing it at once are told, not silently overwritten (SUB-28). Later view state joins here.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotView".
 */
export interface PlotView {
  /**
   * What the analyst has said of catalogue items while collating (CAP-10, CAP-12): new data set aside for now, and revisions reviewed. View state: never a step in the history.
   */
  collation?: CollationView | null;
  /**
   * How tracks outside the time window are drawn (CAP-29). Left out means visible.
   */
  context_tracks?: ContextTracksEnum | null;
  /**
   * The plot's export log: each image exported from it, with its ID, the revision exported, when, by whom, the view and the time, the format and the file's name (SUB-25; decision, product owner, 16 Oct 2026). View state: never a step, so an export changes neither the plot's revision nor any product that drew from it.
   */
  exports?: ImageExport[] | null;
  /**
   * Whether the map shows the narrative entry current time is at in a small box beside its track, for ten minutes of plot time; left out means it does. Turned off and on in the Timeline. View state, like the Tote's lines: never a step in the history (decision, product owner, 15 Oct 2026).
   */
  narrative_on_map?: boolean | null;
  /**
   * The plot's time window: the period shown, one for the whole plot (CAP-28, CAP-29). Start shall not be after end.
   */
  time_window?: TimeRange | null;
  /**
   * Which tracks the Tote compares, and through which measure group (CAP-06, CAP-07). View state, like the window: changing it is never a step in the history (decision, 14 Oct 2026).
   */
  tote?: ToteView | null;
}
/**
 * One image exported from a plot, as the plot's export log records it in its island: view state, never a step (decision, product owner, 16 Oct 2026). What the analyst exported, so the image can be traced and its view shown again.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageExport".
 */
export interface ImageExport {
  /**
   * When it was exported.
   */
  at: string;
  /**
   * Who exported it: the agent's name.
   */
  by?: string | null;
  /**
   * The file's name, without its folder.
   */
  file?: string | null;
  /**
   * Whether the image shows its ID in a footer.
   */
  footer: boolean;
  format: ImageFormatEnum;
  /**
   * Its height in pixels.
   */
  height?: number | null;
  /**
   * The image's ID, in full.
   */
  id: string;
  preset?: ImagePresetEnum | null;
  /**
   * The plot's revision exported (its content hash): the step it was exported at.
   */
  revision: string;
  theme?: ImageThemeEnum | null;
  /**
   * Current time and the time window when it was exported.
   */
  time?: TimeState | null;
  /**
   * Which tracks the Tote compared when it was exported, so the plot traced from the image shows the Tote, and its lines on the map, as the figure did (decision, product owner, 16 Oct 2026).
   */
  tote?: ToteView | null;
  /**
   * The area of the map exported.
   */
  viewport?: Viewport | null;
  /**
   * Its width in pixels.
   */
  width?: number | null;
}
/**
 * Which tracks the Tote compares, and through which measure group: view state in the plot's island, like the time window, so it travels with the plot file but is never a step in its history and never undone (SUB-22; decision, 14 Oct 2026). Ids of tracks no longer in the plot are shown as missing, not refused, because a change to content never changes the island.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteView".
 */
export interface ToteView {
  /**
   * Whether the map draws a thin line from the primary to each secondary at current time; left out means it does (decision, 14 Oct 2026).
   */
  map_lines?: boolean | null;
  /**
   * The measure group shown; left out means core.
   */
  measure_group?: string | null;
  /**
   * The track the others are measured from; left out until one is chosen.
   */
  primary?: string | null;
  /**
   * The tracks measured from the primary, in the order shown.
   */
  secondaries?: string[] | null;
}
/**
 * A plot's whole history, kept in its plot file as the top-level member history (decision 13 Oct). Steps are numbered from 1 with no gaps, in the order they were made.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotHistory".
 */
export interface PlotHistory {
  /**
   * The step the plot's content reflects; 0 for none (an empty plot). Never an abandoned step.
   */
  current: number;
  /**
   * The last step's step_hash, or the starting value for a history with no steps, so a step removed from the end is noticed.
   */
  head_hash: string;
  steps: HistoryStep[];
}
/**
 * One recorded change to a plot, in its plot file's history.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HistoryStep".
 */
export interface HistoryStep {
  /**
   * Features added. A whole-plot feature here never carries its view: the island is not content (SUB-22).
   */
  added?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
        | PlotFeature
      )[]
    | null;
  /**
   * The step this one was applied on top of (0 for the first). Replay follows these links back from a step to the first.
   */
  after: number;
  deleted_ids?: string[] | null;
  deleted_named_set_ids?: string[] | null;
  /**
   * Features changed, in full, replacing those with the same id.
   */
  modified?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
        | PlotFeature
      )[]
    | null;
  /**
   * Named sets added or replaced, by id.
   */
  named_sets?: NamedSet[] | null;
  /**
   * Feature ids in the order the plot holds them after this change, when that is not the natural order (features kept in place, added ones last).
   */
  order?: string[] | null;
  /**
   * The operation that made the change. Usually one; a baseline step, taken when a plot made outside Debrief is first opened, carries all the plot's earlier records.
   *
   * @minItems 1
   */
  records: [ProvRecord, ...ProvRecord[]];
  /**
   * Hash of the plot's content after this step: the plot file with its island and its history left out, as Debrief writes it (SUB-22).
   */
  result_hash: string;
  /**
   * Position in the plot's history, from 1, with no gaps.
   */
  seq: number;
  /**
   * Applied, undone or abandoned: what the after links and the history's current step say. Not part of step_hash, since undo changes it.
   */
  state: StepStateEnum;
  /**
   * SHA-256 of this step's canonical JSON, without step_hash and state, followed by the previous step's step_hash (see the module description).
   */
  step_hash: string;
}
/**
 * Annotation form to host: delete this annotation (feature_id).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DeleteAnnotationMessage".
 */
export interface DeleteAnnotationMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "delete_annotation";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DeleteFeaturesParams".
 */
export interface DeleteFeaturesParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  features: string[];
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Timeline to host: delete this narrative entry (feature_id), as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DeleteNarrativeMessage".
 */
export interface DeleteNarrativeMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "delete_narrative";
}
/**
 * One recorded change, in the earlier layout: a file of its own in the plot's history folder. Read only to move a history into its plot file.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Delta".
 */
export interface Delta {
  /**
   * Features added, never with the whole-plot feature's view.
   */
  added?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
        | PlotFeature
      )[]
    | null;
  /**
   * The delta this one was applied on top of (0 for the first).
   */
  after: number;
  deleted_ids?: string[] | null;
  deleted_named_set_ids?: string[] | null;
  /**
   * Features changed, in full, replacing those with the same id.
   */
  modified?:
    | (
        | TrackFeature
        | AnnotationFeature
        | SensorObservationsFeature
        | SensorFeature
        | SensorCutFeature
        | NarrativeFeature
        | PlotFeature
      )[]
    | null;
  /**
   * Named sets added or replaced, by id.
   */
  named_sets?: NamedSet[] | null;
  /**
   * Feature ids in the order the plot holds them after this change.
   */
  order?: string[] | null;
  /**
   * The operation that made the change.
   *
   * @minItems 1
   */
  records: [ProvRecord, ...ProvRecord[]];
  /**
   * Content hash of the plot file after this delta, island left out.
   */
  result_hash: string;
  schema_version: string;
  /**
   * Position in the plot's history, from 1, with no gaps.
   */
  seq: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DescribeParams".
 */
export interface DescribeParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * What a plot holds, by name and feature id, without positions: what an agent needs to turn a track's name into the id other methods take. Sensors' cuts and narrative entries are counted, not listed (debrief/sensors and debrief/narrative list them).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DescribeReply".
 */
export interface DescribeReply {
  annotations: AnnotationDescribed[];
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  end?: string | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  named_sets: NamedSet[];
  narrative_entries: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  sensors: SensorRow[];
  start?: string | null;
  title?: string | null;
  tracks: TrackDescribed[];
}
/**
 * A sensor as debrief/sensors lists it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorRow".
 */
export interface SensorRow {
  ambiguous: number;
  array_mode?: ArrayModeEnum | null;
  array_offset_m?: number | null;
  colour?: string | null;
  cut_list?: SensorCutRow[] | null;
  cuts: number;
  end?: string | null;
  hidden: boolean;
  host?: string | null;
  host_track_id?: string | null;
  id: string;
  name: string;
  resolved: number;
  start?: string | null;
}
/**
 * A cut as debrief/sensors lists it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorCutRow".
 */
export interface SensorCutRow {
  ambiguous_bearing?: number | null;
  bearing: number;
  comment?: string | null;
  hidden?: boolean | null;
  id: string;
  label?: string | null;
  /**
   * [longitude, latitude] it is drawn from; null outside its host's span.
   *
   * @minItems 2
   * @maxItems 2
   */
  origin?: [number, number] | null;
  origin_derived?: boolean | null;
  range_m?: number | null;
  resolved?: SensorCutKeptEnum | null;
  side?: SideEnum | null;
  time: string;
}
/**
 * A track as debrief/describe lists it, without its positions.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackDescribed".
 */
export interface TrackDescribed {
  colour?: string | null;
  end?: string | null;
  fixes: number;
  hidden: boolean;
  /**
   * Its feature id, which other methods take.
   */
  id: string;
  name: string;
  /**
   * The contact, when the track is a TMA solution.
   */
  solution_of?: string | null;
  start?: string | null;
}
/**
 * Coverage to host: set this item's new data aside for now (item_revision): its mark clears until it is revised (CAP-10).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DismissAskedMessage".
 */
export interface DismissAskedMessage {
  /**
   * The item, at the revision the analyst saw (take_asked, dismiss_asked).
   */
  item_revision: ItemRevision;
  kind: "dismiss_asked";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "DismissNewDataParams".
 */
export interface DismissNewDataParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  source: ItemRevision;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A step in the plot now that read a file with the same content, under any name.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EarlierRead".
 */
export interface EarlierRead {
  at: string;
  by: string;
  /**
   * The step's name, as the History view has it.
   */
  how: string;
  /**
   * The file's name then.
   */
  name: string;
  step: number;
}
/**
 * Map to host: the analyst asked to change this annotation (feature_id): by double-clicking it, which opens its form; or, with annotation, by dragging or nudging it on the map, which changes it so as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EditAnnotationMessage".
 */
export interface EditAnnotationMessage {
  /**
   * An annotation as the form describes it (show_annotation_form, save_annotation), as drawn on the map (annotation_drawn), or as changed on the map (edit_annotation).
   */
  annotation?: AnnotationSpec | null;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "edit_annotation";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EditAnnotationParams".
 */
export interface EditAnnotationParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  annotation: AnnotationAsked;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EditNarrativeParams".
 */
export interface EditNarrativeParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The members to change; null clears one.
   */
  entry: NarrativeSpec;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Map to host: the analyst let go of a track's move, rotate, shear or stretch handle or one of its fixes, or stopped nudging one (feature_id, track_edit); change it so, as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EditTrackMessage".
 */
export interface EditTrackMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "edit_track";
  /**
   * How the analyst moved, rotated, sheared or stretched a track, or moved one of its fixes, on the map (edit_track).
   */
  track_edit: TrackEdit;
}
/**
 * A track moved, rotated, sheared or stretched by hand, as the map, a form or an agent describes it (CAP-01, CAP-02, CAP-21): one recorded, undoable step in the plot's history (SUB-19). Geodesic: a move takes every fix in the period the same range along the same bearing, each along its own geodesic; a rotation keeps each fix's range from the pivot and turns its bearing from the pivot by the angle. A shear and a stretch hold one end of the period (the anchor) and work in the azimuthal equidistant frame about it, where a geodesic through the anchor is a straight line: a shear adds to each fix the dragged end's displacement times the fix's fraction of the time from the anchor to the dragged end; a stretch scales each fix's range from the anchor, keeping its bearing from it. Either way a straight, steady leg stays a straight, steady leg. Fixes outside the period stay where they are, so the joins jump. A single fix moved (move_fix) goes where it is told, alone: its neighbours, its time and its recorded course and speed stay. set_plotting_mode with plotting_mode dr plots the whole track by dead reckoning, each fix placed from the one before by that fix's recorded course and speed, from the track's first fix; with otg it puts the fixes back where they were logged, after the analyst confirms losing any change made while plotted by dead reckoning (discard_dr_changes).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackEdit".
 */
export interface TrackEdit {
  action: TrackEditActionEnum;
  /**
   * The end of the period a shear or a stretch holds fixed.
   */
  anchor?: TrackEditAnchorEnum | null;
  /**
   * How far a rotation turns the fixes about the pivot; positive is clockwise.
   */
  angle?: Angle | null;
  /**
   * Which way a move takes each fix, a shear drags the end that is not held, or a single fix is moved, true, clockwise from north.
   */
  bearing?: Angle | null;
  /**
   * The course made good a shear gives the period: the true bearing, at its first fix, of the geodesic from its first fix to its last. With speed, instead of a distance and a bearing for the dragged end.
   */
  course?: Angle | null;
  /**
   * set_plotting_mode to otg only: plot the track over the ground although it was changed while plotted by dead reckoning, losing those changes, as the analyst confirmed (decision, product owner, 14 Oct 2026). Without it such a change is refused, saying why.
   */
  discard_dr_changes?: boolean | null;
  /**
   * How far a move takes each fix, a shear drags the end that is not held, or a single fix is moved.
   */
  distance?: Length | null;
  /**
   * The time of the one fix a move_fix moves: the fix is found by its time, as a mark is (where two fixes share a time, the first).
   */
  fix_time?: string | null;
  /**
   * The fixes to change: those whose times fall in it, ends included. Left out, the whole track.
   */
  period?: TimeRange | null;
  /**
   * [longitude, latitude] of the position a rotation turns about. Left out, the fix nearest current time in the period, or the period's first fix.
   *
   * @minItems 2
   * @maxItems 2
   */
  pivot?: [number, number] | null;
  /**
   * How set_plotting_mode plots the track, over the ground or by dead reckoning.
   */
  plotting_mode?: PlottingModeEnum | null;
  /**
   * [longitude, latitude] a move_fix puts the fix at, instead of a distance and a bearing from where it is.
   *
   * @minItems 2
   * @maxItems 2
   */
  position?: [number, number] | null;
  /**
   * The speed made good a shear or a stretch gives the period: the geodesic range from its first fix to its last over the time between.
   */
  speed?: Speed | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EditTrackParams".
 */
export interface EditTrackParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * A rotation's default pivot.
   */
  current_time?: string | null;
  edit: TrackEdit;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A method's reply that says nothing more than that it was done: {}.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "EmptyReply".
 */
export interface EmptyReply {}
/**
 * Host to map: draw the map as an image (image_request), as the analyst sees it, at the size, in the theme and with the footer asked for (SUB-25).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ExportImageMessage".
 */
export interface ExportImageMessage {
  /**
   * What image to draw, and how (export_image).
   */
  image_request: ImageRequest;
  kind: "export_image";
}
/**
 * What the host asks the map to draw for an export (export_image).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageRequest".
 */
export interface ImageRequest {
  /**
   * The image's ID in its short form, to draw in a corner; left out for no footer.
   */
  footer_text?: string | null;
  format: ImageFormatEnum;
  preset: ImagePresetEnum;
  theme: ImageThemeEnum;
}
/**
 * A host's image to stamp and log (image given), or an agent's export for an open map to draw (no image; file the full path to write).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ExportImageParams".
 */
export interface ExportImageParams {
  agent: AgentRef;
  allow_newer_schema?: boolean | null;
  file?: string | null;
  footer?: boolean | null;
  format?: ImageFormatEnum | null;
  height?: number | null;
  id?: string | null;
  /**
   * A PNG as base 64, or an SVG's text.
   */
  image?: string | null;
  item: string;
  overwrite?: boolean | null;
  preset?: ImagePresetEnum | null;
  store: string;
  theme?: ImageThemeEnum | null;
  time?: TimeState | null;
  tote?: ToteView | null;
  viewport?: Viewport | null;
  width?: number | null;
}
/**
 * The analyst's own export log, exports.json beside their Debrief configuration: the newest 2,000 exports their plots could not keep.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ExportLog".
 */
export interface ExportLog {
  exports?: LoggedExport[] | null;
}
/**
 * An export recorded in the analyst's own export log, beside their Debrief configuration, where the plot's could not be written (a read-only catalogue, say), so every export stays traceable (decision, product owner, 16 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LoggedExport".
 */
export interface LoggedExport {
  /**
   * The catalogue's own id, from its catalog.json.
   */
  catalogue: string;
  export: ImageExport;
  item: string;
}
/**
 * What exporting an image said, as the host answers an agent's export.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ExportedImage".
 */
export interface ExportedImage {
  file: string;
  id: string;
  note?: string | null;
  recorded: boolean;
  revision: string;
  short: string;
}
/**
 * Plot browser to host: mark this plot (plot_in_store) as one of the analyst's favourites, or not (favourite), in their own settings (BRW-23).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FavouriteAskedMessage".
 */
export interface FavouriteAskedMessage {
  favourite: boolean;
  kind: "favourite_asked";
  /**
   * One plot, by its store and item.
   */
  plot_in_store: PlotInStore;
}
/**
 * A plot the analyst marked as a favourite (BRW-23).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FavouritePlot".
 */
export interface FavouritePlot {
  /**
   * The id in the plot's catalog.json.
   */
  catalogue: string;
  /**
   * The plot's item id in that catalogue.
   */
  item: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FigureIdParams".
 */
export interface FigureIdParams {
  item: string;
  revision?: string | null;
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FigureIdReply".
 */
export interface FigureIdReply {
  id: string;
  revision: string;
  short: string;
}
/**
 * Where an image came from: a plot in one of the analyst's catalogues, at the revision the image was exported at (Find source of image).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FigureSource".
 */
export interface FigureSource {
  /**
   * The catalogue's own id, from its catalog.json.
   */
  catalogue: string;
  /**
   * The image's plot key names another plot: this is a copy of it with the same content at that revision (a colleague's, or one moved to another catalogue).
   */
  copied?: boolean | null;
  /**
   * The plot's current step now.
   */
  current: number;
  /**
   * The export log entry for the image, where the plot's log or the analyst's own has one. A footer's short form may name several exports of one revision: each is a source of its own, to choose from.
   */
  export?: ImageExport | null;
  item: string;
  revision: string;
  /**
   * The step at that revision.
   */
  step: number;
  /**
   * The catalogue's id in the analyst's configuration.
   */
  store?: string | null;
  store_title?: string | null;
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FindImageSourceParams".
 */
export interface FindImageSourceParams {
  /**
   * An image, or a Word or PowerPoint file of them.
   */
  file?: string | null;
  /**
   * An ID typed from a footer, in full or short.
   */
  id?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FindJumpsParams".
 */
export interface FindJumpsParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  period?: TimeRange | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  threshold?: Speed | null;
}
/**
 * Map to host: the analyst asked to colour, label or comment on a fix (feature_id, fix_time), by right-clicking it or pressing Enter on a fix chosen with the keyboard.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FixChosenMessage".
 */
export interface FixChosenMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  /**
   * The time of the fix the analyst chose on the map (fix_chosen).
   */
  fix_time: string;
  kind: "fix_chosen";
}
/**
 * A fix's own colour, label or comment; null or "" takes one away.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FixMarkChanges".
 */
export interface FixMarkChanges {
  colour?: string | null;
  comment?: string | null;
  label?: string | null;
  show_label?: boolean | null;
  show_symbol?: boolean | null;
}
/**
 * Plot browser to host (VS Code): give the browser the whole window, maximising its editor group and hiding the Side Bar and Panel, or, pressed again, bring them back; no setting changed (BRW-37).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FocusAskedMessage".
 */
export interface FocusAskedMessage {
  kind: "focus_asked";
}
/**
 * A REP file in the folder, and the item already holding it as a source, if any.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FolderRun".
 */
export interface FolderRun {
  /**
   * The item already holding this file's contents: it is not imported again.
   */
  item?: string | null;
  path: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FolderRunsParams".
 */
export interface FolderRunsParams {
  /**
   * A folder of REP files, one for each simulation run.
   */
  folder: string;
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FolderRunsReply".
 */
export interface FolderRunsReply {
  runs: FolderRun[];
}
/**
 * Host to form: the tool is running (message).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FormBusyMessage".
 */
export interface FormBusyMessage {
  kind: "form_busy";
  message: string;
}
/**
 * Host to form: the run failed or a value was refused (message).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FormErrorMessage".
 */
export interface FormErrorMessage {
  kind: "form_error";
  message: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "FormatSettings".
 */
export interface FormatSettings {
  angle_decimals: number;
  duration_decimals: number;
  duration_unit: DurationUnitEnum;
  length_decimals: number;
  length_unit: LengthUnitEnum;
  position_decimals: number;
  position_notation: PositionNotationEnum;
  show_milliseconds: boolean;
  speed_decimals: number;
  speed_unit: SpeedUnitEnum;
  time_style: TimeStyleEnum;
  /**
   * IANA time zone for display, or UTC for Zulu time (SUB-01).
   */
  time_zone: string;
}
/**
 * Each plot's run of a cross-plot run, gathered into one result with its provenance (CAP-26, CAP-27, CAP-30). Plots the run did not reach are listed as not_reached.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "GatherRunsParams".
 */
export interface GatherRunsParams {
  /**
   * Who ran it.
   */
  agent: AgentRef;
  parameters?: ParameterValue[] | null;
  runs: CrossPlotRun[];
  /**
   * When the run began.
   */
  started: string;
  /**
   * The tool's name.
   */
  tool: string;
  track_names: string[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "GotoParams".
 */
export interface GotoParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  step: number;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Where a plot's history stood, in the earlier layout (history/head.json). Read only to move a history into its plot file.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HistoryHead".
 */
export interface HistoryHead {
  /**
   * Deltas undone and then superseded by a new change.
   */
  abandoned?: number[] | null;
  /**
   * Sequence number of the last delta the plot reflects; 0 for none.
   */
  current: number;
  /**
   * Highest sequence number written.
   */
  latest: number;
  /**
   * Content hash the plot file has when it reflects current, island left out.
   */
  plot_hash: string;
  schema_version: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HistoryParams".
 */
export interface HistoryParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HistoryReply".
 */
export interface HistoryReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  steps: ListedStep[];
}
/**
 * A step as the History panel lists it (SUB-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ListedStep".
 */
export interface ListedStep {
  /**
   * The step it was made after: what undoing it goes back to.
   */
  after?: number | null;
  /**
   * Who made it: each of its records' agents, once.
   */
  agent: string;
  at: string;
  kind: ProvActivityKindEnum;
  /**
   * The first record's notes: they name an edit made without a tool.
   */
  notes: string[];
  records: number;
  /**
   * It changes only the plot's records, so undo takes it with the step before.
   */
  records_only: boolean;
  seq: number;
  status: StepStateEnum;
  /**
   * The tool that made it; null for an edit made without one.
   */
  tool?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HostAnswerParams".
 */
export interface HostAnswerParams {
  id: string;
  problem?: string | null;
  result?: ExportedImage | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HostPollParams".
 */
export interface HostPollParams {
  /**
   * Seconds to wait for a request.
   */
  wait_s?: number | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HostPollReply".
 */
export interface HostPollReply {
  requests: HostRequest[];
}
/**
 * An agent's export, asked of the open map by the service.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "HostRequest".
 */
export interface HostRequest {
  agent: AgentRef;
  file: string;
  footer?: boolean | null;
  format: ImageFormatEnum;
  id: string;
  item: string;
  kind: HostRequestKindEnum;
  overwrite?: boolean | null;
  preset?: ImagePresetEnum | null;
  store: string;
  theme?: ImageThemeEnum | null;
}
/**
 * Map to host: the image drawn (image), for its ID to go into its metadata; or, with message alone, why it could not be drawn.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageRenderedMessage".
 */
export interface ImageRenderedMessage {
  /**
   * The image the map drew (image_rendered).
   */
  image?: RenderedImage | null;
  kind: "image_rendered";
  message?: string | null;
}
/**
 * The image the map drew (image_rendered), before its ID goes into its metadata.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RenderedImage".
 */
export interface RenderedImage {
  /**
   * A PNG as base 64, or an SVG as its text.
   */
  data: string;
  format: ImageFormatEnum;
  height: number;
  /**
   * What the image leaves out that the map shows, for the analyst: reference tiles that could not be read, say.
   */
  notes?: string[] | null;
  /**
   * The area of the map drawn.
   */
  viewport?: Viewport | null;
  width: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImageSources".
 */
export interface ImageSources {
  images: TracedImage[];
  problem?: string | null;
  skipped?: SkippedPicture[] | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TracedImage".
 */
export interface TracedImage {
  /**
   * The ID as read, or as typed from a footer, in full or its short form.
   */
  id: string;
  short: string;
  sources: FigureSource[];
  where: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SkippedPicture".
 */
export interface SkippedPicture {
  where: string;
  why: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImportNarrativeParams".
 */
export interface ImportNarrativeParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  duplicates?: DuplicatesEnum | null;
  /**
   * The plot's id.
   */
  item: string;
  path: string;
  /**
   * The source of entries whose document names none.
   */
  platform?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  /**
   * A platform's track: its id, or null for none.
   */
  tracks?: NameMap | null;
  /**
   * The entry types to read; "" for entries with none. Left out: all.
   */
  types?: string[] | null;
  /**
   * Only entries within the plot's tracks' period.
   */
  within_period?: boolean | null;
}
/**
 * A name mapped to an id, or to null for none: a platform's track, a track name's host track, a track's plotting mode.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NameMap".
 */
export interface NameMap {
  [k: string]: string | null;
}
/**
 * A REP file, a legacy plot file or a Word or PDF document imported as a new plot.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImportParams".
 */
export interface ImportParams {
  agent: AgentRef;
  allow_newer_schema?: boolean | null;
  duplicates?: DuplicatesEnum | null;
  /**
   * How a REP file's tracks are plotted, otg or dr, one for all or by track name.
   */
  modes?: string | NameMap | null;
  path: string;
  /**
   * The source of entries whose document names none.
   */
  platform?: string | null;
  /**
   * The words saying how to change a remembered choice.
   */
  remembered?: string | null;
  store: string;
  /**
   * An ASW document's track.
   */
  track_name?: string | null;
  /**
   * A platform's track: its id, or null for none.
   */
  tracks?: NameMap | null;
  /**
   * The entry types to read; "" for entries with none. Left out: all.
   */
  types?: string[] | null;
  /**
   * Only entries within the plot's tracks' period.
   */
  within_period?: boolean | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImportReply".
 */
export interface ImportReply {
  annotations?: number | null;
  fixes: number;
  item: string;
  narrative_entries?: number | null;
  /**
   * How each track is plotted, and how to change a remembered choice.
   */
  notes?: string[] | null;
  omitted: string[];
  tracks: string[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ImportSensorParams".
 */
export interface ImportSensorParams {
  again?: boolean | null;
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  hosts?: NameMap | null;
  /**
   * The plot's id.
   */
  item: string;
  path: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A change to the plot's island, never a step, and the view as it now is.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "IslandChangeReply".
 */
export interface IslandChangeReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  view?: PlotView | null;
  view_hash: string;
}
/**
 * The plot's view (its island, SUB-22) and its hash, which a change to the view is checked against.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "IslandReply".
 */
export interface IslandReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The view; null if the plot has none.
   */
  view?: PlotView | null;
  view_hash: string;
}
/**
 * A catalogue item, by its catalogue's own id, and the revision the analyst saw.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ItemAsked".
 */
export interface ItemAsked {
  catalogue: string;
  item: string;
  revision?: string | null;
}
/**
 * A fix reached faster than the threshold.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "Jump".
 */
export interface Jump {
  /**
   * A dead-reckoned track's jump: its logged speed.
   */
  logged?: boolean | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  position: [number, number];
  since: string;
  /**
   * null when at the same time as the fix before, somewhere else.
   */
  speed?: Speed | null;
  time: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "JumpsReply".
 */
export interface JumpsReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  feature: string;
  jumps: Jump[];
  /**
   * How many steps the history holds.
   */
  latest: number;
  median_speed?: Speed | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  threshold: Speed;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "KnownStore".
 */
export interface KnownStore {
  /**
   * Unique within this file; stable when the store is renamed.
   */
  id: string;
  kind: StoreKindEnum;
  /**
   * Absolute path to the folder holding catalog.json: a POSIX path, a Windows drive path or a UNC share.
   */
  location: string;
  /**
   * When true, Debrief offers no action that would write to the store. A courtesy, not access control: filesystem permissions decide that (SEC-01).
   */
  read_only?: boolean | null;
  /**
   * The name the analyst sees.
   */
  title: string;
}
/**
 * Map to host: the analyst asked to leave the earlier revision shown read-only and go to the plot's latest (no members).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LatestAskedMessage".
 */
export interface LatestAskedMessage {
  kind: "latest_asked";
}
/**
 * Coverage to host: the analyst confirmed or linked (linked true), or refused or unlinked (linked false), a track in another item as the platform of the plot's track (feature_id, source), as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LinkChangedMessage".
 */
export interface LinkChangedMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "link_changed";
  /**
   * Whether the source is the track's platform (link_changed).
   */
  linked: boolean;
  /**
   * A track in a catalogue item (source_chosen, link_changed).
   */
  source: SourceTrackRef;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "LinkTracksParams".
 */
export interface LinkTracksParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  linked: boolean;
  source: SourceTrackRef;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MarkFixParams".
 */
export interface MarkFixParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  changes: FixMarkChanges;
  colour_name?: string | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * Read as cleaning's other methods read it; unused.
   */
  period?: TimeRange | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  time: string;
}
/**
 * One measure the Tote can show. The core measures are Debrief's own; a study may add more (CAP-07), each worked out in Python.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureDefinition".
 */
export interface MeasureDefinition {
  display: MeasureDisplayEnum;
  /**
   * How it is worked out, in a sentence.
   */
  explanation?: string | null;
  /**
   * Unique among measures, such as range or relative_bearing.
   */
  id: string;
  /**
   * Its row heading in the Tote, before the unit, short enough for a narrow view.
   */
  label: string;
  quantity_kind: QuantityKindEnum;
  subject: MeasureSubjectEnum;
  /**
   * Its name in full, for hover text and screen readers.
   */
  title: string;
}
/**
 * A named, reusable set of measures tied to a mode of analysis (CAP-07), shown by the Tote in this order. Every group extends the shared core: extends names the group it adds to (core itself extends nothing). A study's own groups will be defined by its lead analyst and kept in the study catalogue, shared by every plot in the study.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureGroup".
 */
export interface MeasureGroup {
  description?: string | null;
  /**
   * The group whose measures come first, before this one's own; left out for core.
   */
  extends?: string | null;
  id: string;
  /**
   * The ids of the measures shown, in order, those of the group it extends included.
   */
  measures: string[];
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureGroupsReply".
 */
export interface MeasureGroupsReply {
  groups: MeasureGroup[];
  measures: MeasureDefinition[];
}
/**
 * One measure's value at current time; value left out where it cannot be worked out (no depth recorded, say).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MeasureValue".
 */
export interface MeasureValue {
  measure: string;
  /**
   * The UCUM unit of value, such as m, deg or m/s; formatted for people by the views (SUB-04).
   */
  unit?: string | null;
  value?: number | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MergeTracksParams".
 */
export interface MergeTracksParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  features: string[];
  /**
   * The plot's id.
   */
  item: string;
  name?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Undo or redo.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "MoveParams".
 */
export interface MoveParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * The analyst's choices before a narrative is read, as legacy Debrief asked them (debrief_io.Choices).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeChoices".
 */
export interface NarrativeChoices {
  duplicates?: DuplicatesEnum | null;
  /**
   * The source of entries whose document names none.
   */
  platform?: string | null;
  /**
   * A platform's track: its id, or null for none.
   */
  tracks?: NameMap | null;
  /**
   * The entry types to read; "" for entries with none. Left out: all.
   */
  types?: string[] | null;
  /**
   * Only entries within the plot's tracks' period.
   */
  within_period?: boolean | null;
}
/**
 * What the analyst answered for documents of one dialect: the types not read (so a type not seen before is read), whether only entries within the plot's period, and the track each platform was said to be.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeImportAnswers".
 */
export interface NarrativeImportAnswers {
  /**
   * The dialect, such as narrative-document or rider-narrative.
   */
  dialect: string;
  /**
   * Entry types the analyst chose not to read; "" for entries with no type.
   */
  skip_types?: string[] | null;
  /**
   * The track the analyst said each platform is, by the track's name.
   */
  tracks?: PlatformTrack[] | null;
  /**
   * Only the entries within the plot's tracks' period.
   */
  within_period?: boolean | null;
}
/**
 * A platform, as a document names it, and the track it was said to be.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlatformTrack".
 */
export interface PlatformTrack {
  platform: string;
  /**
   * The track's name; left out, the platform belongs to no track.
   */
  track?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeImportReply".
 */
export interface NarrativeImportReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  entries: number;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  omitted: string[];
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  sources: string[];
}
/**
 * Timeline to host: the analyst turned the narrative box on the map on or off (narrative_on_map); save it in the plot's island.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeOnMapChangedMessage".
 */
export interface NarrativeOnMapChangedMessage {
  kind: "narrative_on_map_changed";
  /**
   * Whether the map shows the narrative entry current time is at beside its track (show_timeline, narrative_on_map_changed): the plot's PlotView.narrative_on_map; left out means it does.
   */
  narrative_on_map: boolean;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeParams".
 */
export interface NarrativeParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  at?: string | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  end?: string | null;
  /**
   * The plot's id.
   */
  item: string;
  limit?: number | null;
  offset?: number | null;
  sources?: string[] | null;
  start?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  text?: string | null;
  types?: string[] | null;
}
/**
 * What a narrative file holds, before it is read (CAP-19).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativePreview".
 */
export interface NarrativePreview {
  /**
   * Entries the plot has already: the same time, source and text.
   */
  already?: number | null;
  content_hash?: string | null;
  described: string;
  /**
   * A document's dialect; null for REP.
   */
  dialect?: string | null;
  earlier?: EarlierRead[] | null;
  end?: string | null;
  entries: number;
  /**
   * ASW data: positions of a track, not narrative.
   */
  fixes: number;
  /**
   * rep, docx, doc or pdf.
   */
  format: string;
  name: string;
  notes: string[];
  omitted: string[];
  /**
   * Entries outside the plot's tracks' period.
   */
  outside: number;
  /**
   * The source those entries will have.
   */
  platform?: string | null;
  plot_end?: string | null;
  plot_start?: string | null;
  sources: PreviewSource[];
  start?: string | null;
  types: PreviewCount[];
  /**
   * Entries whose document names no platform.
   */
  unnamed: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PreviewSource".
 */
export interface PreviewSource {
  count: number;
  name: string;
  /**
   * The track it would belong to; null for none.
   */
  track_id?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PreviewCount".
 */
export interface PreviewCount {
  count: number;
  name: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeReply".
 */
export interface NarrativeReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * The entry current time is at, among those matching; null if none.
   */
  current?: string | null;
  entries: NarrativeRow[];
  /**
   * How many steps the history holds.
   */
  latest: number;
  offset: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  sources: NarrativeTally[];
  total: number;
  types: NarrativeTally[];
}
/**
 * An entry as debrief/narrative lists it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeRow".
 */
export interface NarrativeRow {
  entry_type?: string | null;
  id: string;
  source: string;
  text: string;
  time: string;
  track_id?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeTally".
 */
export interface NarrativeTally {
  entries: number;
  name: string;
}
/**
 * Host to Timeline: the entry was added or changed (feature_id), so the form closes and the list shows it; or, with message, why it was not.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NarrativeSavedMessage".
 */
export interface NarrativeSavedMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "narrative_saved";
  message?: string | null;
}
/**
 * The parameters of a method that takes none.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "NoParams".
 */
export interface NoParams {}
/**
 * Host to Timeline: open the form to add a narrative entry, or to change the one named (feature_id), as a command or an agent asked.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OpenNarrativeFormMessage".
 */
export interface OpenNarrativeFormMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "open_narrative_form";
}
/**
 * Given agent, a retired presentation.json is made a recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OpenParams".
 */
export interface OpenParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * Shown read-only: an interrupted change is not recovered.
   */
  read_only?: boolean | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * The plot made whole, its base and its view.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OpenReply".
 */
export interface OpenReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * A retired presentation.json was made one recorded step.
   */
  migrated?: boolean | null;
  /**
   * The plot with a retired presentation.json applied in memory, where it could not be migrated.
   */
  plot?: DebriefFeatureCollection | null;
  /**
   * What opening repaired, for the analyst; false, not a list, when it was opened read-only and nothing was recovered (as sent since 16 Oct 2026).
   */
  recovered: string[] | boolean;
  /**
   * The view; null if the plot has none.
   */
  view?: PlotView | null;
  view_hash: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OpenRevisionParams".
 */
export interface OpenRevisionParams {
  /**
   * The image whose export log entry to give.
   */
  id?: string | null;
  item: string;
  revision: string;
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "OpenRevisionReply".
 */
export interface OpenRevisionReply {
  current: number;
  export?: ImageExport | null;
  latest: number;
  plot: DebriefFeatureCollection;
  revision: string;
  step: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ParameterDeclaration".
 */
export interface ParameterDeclaration {
  /**
   * Required when kind is choice.
   */
  choices?: string[] | null;
  default?: number | string | boolean | Length | Speed | Angle | Duration | AngularRate | null;
  /**
   * Shown beside the field on the form (CAP-24).
   */
  explanation?: string | null;
  kind: ParameterKindEnum;
  /**
   * Upper bound, as for minimum.
   */
  maximum?: number | null;
  /**
   * Lower bound for number, integer and quantity kinds; for a quantity, in the default's unit.
   */
  minimum?: number | null;
  name: string;
  /**
   * Required when kind is quantity.
   */
  quantity_kind?: QuantityKindEnum | null;
  required?: boolean | null;
  title: string;
}
/**
 * Time controller to host, and host to Timeline: current time started or stopped playing (playing). The Timeline follows current time again when playing starts.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlayingChangedMessage".
 */
export interface PlayingChangedMessage {
  kind: "playing_changed";
  /**
   * Whether current time is playing (playing_changed).
   */
  playing: boolean;
}
/**
 * A method that changes one plot, recorded with who made it (SUB-24).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotChangeParams".
 */
export interface PlotChangeParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A change to one plot: whether it changed, the feature it made or changed, and what the step's record says beyond its name.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotChangeReply".
 */
export interface PlotChangeReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
}
/**
 * A plot a change could not reach, and why, for the analyst (BRW-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotLeftOut".
 */
export interface PlotLeftOut {
  /**
   * The plot's id.
   */
  item: string;
  reason: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * A plot as debrief/plots lists it, read from its catalogue item alone: enough for an agent to choose one and name it to the other methods.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotListed".
 */
export interface PlotListed {
  end?: string | null;
  /**
   * The plot's id.
   */
  item: string;
  start?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  tags?: string[] | null;
  title: string;
  /**
   * Its tracks' names.
   */
  tracks: string[];
  variables?: RunVariable[] | null;
}
/**
 * Plot browser or results to host: open this plot (plot_in_store) in the plot editor, beside the browser (BRW-09, BRW-36), or from a row of a cross-plot result (CAP-30).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotOpenAskedMessage".
 */
export interface PlotOpenAskedMessage {
  kind: "plot_open_asked";
  /**
   * One plot, by its store and item.
   */
  plot_in_store: PlotInStore;
}
/**
 * A method on one plot, inside its history (SUB-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotParams".
 */
export interface PlotParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * What every method on one plot answers, besides its own members.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotReply".
 */
export interface PlotReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
}
/**
 * A simplified sketch of a plot's tracks, read from its plot file, drawn on the browser's map for the plot under the pointer or selected (BRW-07, BRW-30). A few hundred points a track at most.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotSketch".
 */
export interface PlotSketch {
  /**
   * The plot's id.
   */
  item: string;
  /**
   * Why the plot file could not be read, for the analyst.
   */
  problem?: string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  tracks: SketchTrack[];
}
/**
 * One track of a sketch.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SketchTrack".
 */
export interface SketchTrack {
  name: string;
  /**
   * Its positions, simplified: longitude then latitude, WGS84 degrees, in turn.
   */
  points: number[];
}
/**
 * Which plots to list; nothing given, every plot of every catalogue.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotsParams".
 */
export interface PlotsParams {
  /**
   * At most this many; left out, 100.
   */
  limit?: number | null;
  /**
   * The store to list; left out, every store.
   */
  store?: string | null;
  /**
   * Words a plot must all hold, ignoring case, in its title, its id, its tracks' names or its tags.
   */
  text?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PlotsReply".
 */
export interface PlotsReply {
  /**
   * How many plots match, those past the limit among them.
   */
  matched: number;
  plots: PlotListed[];
  /**
   * The catalogues and plots that could not be read, and why.
   */
  problems: string[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PreviewNarrativeParams".
 */
export interface PreviewNarrativeParams {
  agent?: AgentRef | null;
  /**
   * Given, its period and tracks are taken into account.
   */
  item?: string | null;
  path: string;
  store?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "PreviewSensorParams".
 */
export interface PreviewSensorParams {
  agent?: AgentRef | null;
  item: string;
  path: string;
  store: string;
}
/**
 * Webview to host: loaded and listening.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ReadyMessage".
 */
export interface ReadyMessage {
  kind: "ready";
}
/**
 * Timeline to host: the analyst pressed Redo (Ctrl+Shift+Z or Ctrl+Y; Cmd+Shift+Z on macOS) with focus in the Timeline but not in a text box: redo the step last undone.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RedoAskedMessage".
 */
export interface RedoAskedMessage {
  kind: "redo_asked";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RemoveJumpsParams".
 */
export interface RemoveJumpsParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  period?: TimeRange | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  threshold?: Speed | null;
  times: string[];
}
/**
 * A tag renamed, or removed, in every plot of the writable catalogues named (BRW-22); renamed to a tag a plot holds already, the two merge.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RenameTagParams".
 */
export interface RenameTagParams {
  /**
   * Who changed them (BRW-42).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The stores to change; left out, every writable store.
   */
  stores?: string[] | null;
  tag: string;
  /**
   * The new name; left out, the tag is removed.
   */
  to?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RepTracksParams".
 */
export interface RepTracksParams {
  path: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RepTracksReply".
 */
export interface RepTracksReply {
  /**
   * otg or dr, when the file's ;;MODE: line says how its tracks are plotted: the host does not ask.
   */
  mode?: string | null;
  tracks: string[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ResolveAmbiguityParams".
 */
export interface ResolveAmbiguityParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * With keep bearing or ambiguous_bearing: resolved cuts made ambiguous again in the same step, as a box drawn over their kept bearings with Select bearings on asks (product owner, 28 Oct 2026); one not resolved is left. Given (even empty), with other_cut_ids, the step is named for a box: "Kept 12 Towed array cuts to starboard and made 15 ambiguous again". Hidden cuts are left as they are.
   */
  clear_cut_ids?: string[] | null;
  /**
   * The cuts to resolve, by feature id. Or give sensor_ids, and perhaps a period.
   */
  cut_ids?: string[] | null;
  /**
   * The plot's id.
   */
  item: string;
  keep: AmbiguityKeepEnum;
  /**
   * With keep bearing or ambiguous_bearing: cuts kept on their other bearing in the same step, so one step keeps some cuts' first bearings and others' twins, as a box drawn over the Bearings plot with Select bearings on asks (product owner, 28 Oct 2026). A cut named here and in cut_ids was boxed on both sides: it is left as it is, and the step says so. Hidden cuts are left as they are.
   */
  other_cut_ids?: string[] | null;
  /**
   * The cuts whose times fall in it, ends included, of the sensors named.
   */
  period?: TimeRange | null;
  /**
   * Sensors whose cuts in the period are resolved; every cut of each, without a period.
   */
  sensor_ids?: string[] | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Map to host: the analyst Alt-clicked one of an ambiguous cut's two lines (feature_id, the cut), keeping that bearing (keep: bearing or ambiguous_bearing), or chose a Keep or Make ambiguous again button in the popover a plain click on the cut shows (keep: bearing, ambiguous_bearing or ambiguous), as one recorded step (CAP-22; product owner, 24 Oct 2026: a plain click only selects).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ResolveAskedMessage".
 */
export interface ResolveAskedMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  /**
   * Which of an ambiguous cut's bearings the analyst clicked, to keep (resolve_asked).
   */
  keep: AmbiguityKeepEnum;
  kind: "resolve_asked";
}
/**
 * Results to host: save the cross-plot result shown as a catalogue item of its own, its parents the plots that contributed (CAP-26). The host asks which catalogue and the title, then answers with show_cross_plot.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ResultSaveAskedMessage".
 */
export interface ResultSaveAskedMessage {
  kind: "result_save_asked";
}
/**
 * Coverage to host: the analyst reviewed the plot against the items revised since it drew from them; clear its review flag (CAP-12).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ReviewClearedMessage".
 */
export interface ReviewClearedMessage {
  kind: "review_cleared";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ReviewFlagListed".
 */
export interface ReviewFlagListed {
  catalogue: string;
  item: string;
  /**
   * What the flag says, for its tooltip and screen readers.
   */
  note: string;
  /**
   * Each item revised since the product took data from it, at its revision now.
   */
  revised: ItemRef[];
  /**
   * The store it is in; null if none in the configuration holds it.
   */
  store?: string | null;
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ReviewFlagsReply".
 */
export interface ReviewFlagsReply {
  flags: ReviewFlagListed[];
}
/**
 * The plot is shown as it was at an earlier revision, read-only: the one an image was exported at (show_plot).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RevisionShown".
 */
export interface RevisionShown {
  /**
   * The image's ID, in its short form, when one was traced.
   */
  figure?: string | null;
  /**
   * The plot's current step now.
   */
  latest: number;
  revision: string;
  /**
   * The step whose revision is shown.
   */
  step: number;
}
/**
 * One plot of a cross-plot run (CAP-26): the tool run read-only on the tracks named, nothing written. Only a tool whose results are numbers, tables or graphs may run on a set.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RunOnPlotParams".
 */
export interface RunOnPlotParams {
  /**
   * The plot's id.
   */
  item: string;
  parameters?: ParameterValue[] | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  /**
   * The tool's name.
   */
  tool: string;
  /**
   * The tracks to run it on, by name (ignoring case), in the order the tool takes them.
   */
  track_names: string[];
}
/**
 * Form to host: run the tool with these values (tool_name, parameters).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "RunToolMessage".
 */
export interface RunToolMessage {
  kind: "run_tool";
  parameters: ParameterValue[];
  tool_name: string;
}
/**
 * Annotation form to host: add this annotation, or change the one named (annotation, and feature_id when changing one).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SaveAnnotationMessage".
 */
export interface SaveAnnotationMessage {
  /**
   * An annotation as the form describes it (show_annotation_form, save_annotation), as drawn on the map (annotation_drawn), or as changed on the map (edit_annotation).
   */
  annotation: AnnotationSpec;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "save_annotation";
}
/**
 * Timeline to host: add this narrative entry, or change the one named (narrative, and feature_id when changing one), as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SaveNarrativeMessage".
 */
export interface SaveNarrativeMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "save_narrative";
  /**
   * A narrative entry as the Timeline's form describes it (save_narrative).
   */
  narrative: NarrativeSpec;
}
/**
 * A cross-plot result saved as a catalogue item of its own in the store named, its parents each plot that contributed, at the revision it ran at (CAP-26, SUB-23).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SaveResultParams".
 */
export interface SaveResultParams {
  /**
   * Who saved it.
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  result: CrossPlotResult;
  /**
   * The store to save it in: a writable one.
   */
  store: string;
  /**
   * Its title; left out, the tool's and how many plots it ran on.
   */
  title?: string | null;
}
/**
 * The saved result's item, and its title.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SaveResultReply".
 */
export interface SaveResultReply {
  item: string;
  store: string;
  title: string;
}
/**
 * A tool's results gathered across a set of plots, saved as a result item's result asset (CAP-26): the result as the results panel showed it, every plot of the set and what became of it among it (CAP-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SavedResult".
 */
export interface SavedResult {
  result: CrossPlotResult;
  schema_version: string;
}
/**
 * Map to host: the analyst changed the selection (selection); with leg, by picking that leg of the one TMA solution selected, so the Outline and the forms take it too (CAP-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SelectionChangedMessage".
 */
export interface SelectionChangedMessage {
  kind: "selection_changed";
  /**
   * Which leg of the solution selected was chosen, or holds the position chosen, from 1.
   */
  leg?: number | null;
  selection: Selection;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorImportReply".
 */
export interface SensorImportReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  cuts: number;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  omitted: string[];
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  sensors: string[];
}
/**
 * A sensor a file's lines hold, by track and name.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorInFile".
 */
export interface SensorInFile {
  ambiguous: number;
  /**
   * Its cuts with a bearing.
   */
  cuts: number;
  end: string;
  /**
   * That track's name.
   */
  host?: string | null;
  /**
   * The plot's track that would carry it; null: ask.
   */
  host_track_id?: string | null;
  lines: number;
  matched_by?: MatchedByEnum | null;
  name: string;
  sensor: string;
  start: string;
  /**
   * The track name the lines give.
   */
  track: string;
}
/**
 * What a .dsf or REP file's sensor lines hold, before they are read (CAP-22).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorPreview".
 */
export interface SensorPreview {
  content_hash: string;
  cuts: number;
  earlier: EarlierRead[];
  /**
   * Position lines: the file holds a track too.
   */
  fixes: number;
  name: string;
  notes: string[];
  omitted: string[];
  sensors: SensorInFile[];
  tracks: TrackListed[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TrackListed".
 */
export interface TrackListed {
  id: string;
  name: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorsParams".
 */
export interface SensorsParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  cuts?: boolean | null;
  /**
   * The plot's id.
   */
  item: string;
  period?: TimeRange | null;
  sensor_ids?: string[] | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SensorsReply".
 */
export interface SensorsReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  sensors: SensorRow[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetArrayOffsetParams".
 */
export interface SetArrayOffsetParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  mode?: ArrayModeEnum | null;
  /**
   * Distance astern; null for at the ship.
   */
  offset?: Length | null;
  sensor_ids: string[];
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Which catalogues an assistant may read (SEC-08), as the analyst allows them; none turns assistants off. It holds while the service runs, and is never written.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetAssistantParams".
 */
export interface SetAssistantParams {
  /**
   * The stores' ids; empty for none.
   */
  stores: string[];
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetColourParams".
 */
export interface SetColourParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  colour: string;
  /**
   * The colour's name, for the step's name.
   */
  colour_name?: string | null;
  features: string[];
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Host to map: draw tracks outside the window this way (context_tracks), the analyst's setting already applied.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetContextMessage".
 */
export interface SetContextMessage {
  /**
   * How tracks outside the time window are drawn (CAP-29).
   */
  context_tracks: ContextTracksEnum;
  kind: "set_context";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetHiddenParams".
 */
export interface SetHiddenParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  features: string[];
  hidden: boolean;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Host to map: the narrative entry current time is at, where it belongs to a track (timeline_entry), to show beside that track's marker; none to take it away.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetNarrativeMessage".
 */
export interface SetNarrativeMessage {
  kind: "set_narrative";
  /**
   * The narrative entry current time is at, to show on the map beside its track (set_narrative).
   */
  timeline_entry?: TimelineEntry | null;
}
/**
 * One row of the Timeline (CAP-05, CAP-20): a narrative entry, a time-only annotation (a note or a period) or a comment on a track's fix, as the Timeline lists them, in one time order.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimelineEntry".
 */
export interface TimelineEntry {
  /**
   * That track's colour, lower-case hex RGB.
   */
  colour?: string | null;
  /**
   * The end of its period; left out for a single time.
   */
  end?: string | null;
  /**
   * A narrative entry's type, in its source's words.
   */
  entry_type?: string | null;
  /**
   * An annotation or track hidden on the map.
   */
  hidden?: boolean | null;
  /**
   * The narrative entry's or annotation's feature id, or fix:<track>:<time> for a fix's comment.
   */
  id: string;
  kind: TimelineEntryKindEnum;
  /**
   * Who wrote a narrative entry; an annotation's name; the track a fix comment is on; the item supplying a period of data.
   */
  source: string;
  /**
   * Its time, or the start of its period.
   */
  start: string;
  /**
   * Its text.
   */
  text?: string | null;
  /**
   * The track it belongs to: a narrative entry's track, or a fix's.
   */
  track?: string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetNorthArrowParams".
 */
export interface SetNorthArrowParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  shown: boolean;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Plot browser to host: run a tool across these plots (plots), the analyst choosing the tracks and the tool next (BRW-26). The host answers with show_plots carrying set_run as each plot is done, and the result in the results panel (BRW-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetRunAskedMessage".
 */
export interface SetRunAskedMessage {
  kind: "set_run_asked";
  /**
   * Plots, each by its store and item (tags_asked, set_run_asked).
   */
  plots: PlotInStore[];
}
/**
 * Plot browser to host: cancel the run across a set of plots; the plots not yet run are listed as not reached (BRW-27, CAP-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetRunCancelledMessage".
 */
export interface SetRunCancelledMessage {
  kind: "set_run_cancelled";
}
/**
 * How far a cross-plot run has got, as the Plot browser shows it: the tool, how many plots of how many are done, and whether the run has finished (BRW-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetRunProgress".
 */
export interface SetRunProgress {
  done: number;
  /**
   * The run has finished, gathered or cancelled; the browser stops showing it.
   */
  finished?: boolean | null;
  of: number;
  tool_title: string;
}
/**
 * Host to map: the selection changed elsewhere (selection); chosen in the Outline and one TMA solution's, the row chosen and its leg, so the map drags what was chosen (CAP-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetSelectionMessage".
 */
export interface SetSelectionMessage {
  kind: "set_selection";
  /**
   * Which leg of the solution selected was chosen, or holds the position chosen, from 1.
   */
  leg?: number | null;
  outline_row?: OutlineRowEnum | null;
  selection: Selection;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetSourcePreferenceParams".
 */
export interface SetSourcePreferenceParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  period: TimeRange;
  source: SourceTrackRef;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Tags added to and removed from plots, ignoring case (BRW-19, BRW-28). Not a step in any plot's history (BRW-18).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetTagsParams".
 */
export interface SetTagsParams {
  /**
   * Tags to add; one held already in other letters keeps its spelling.
   */
  add?: string[] | null;
  /**
   * Who changed them (BRW-42).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  plots: PlotInStore[];
  /**
   * Tags to remove.
   */
  remove?: string[] | null;
}
/**
 * Host to map: current time changed elsewhere (time).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetTimeMessage".
 */
export interface SetTimeMessage {
  kind: "set_time";
  time: TimeState;
}
/**
 * Host to map: which tracks the Tote compares (tote_view), for a thin line from the primary to each secondary at current time unless its map_lines is false; none when nothing is chosen.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetToteMessage".
 */
export interface SetToteMessage {
  kind: "set_tote";
  /**
   * Which tracks the Tote compares, as saved in the plot (show_tote, set_tote) or as the analyst chose (tote_changed).
   */
  tote_view?: ToteView | null;
}
/**
 * Each interval given is a duration, "off", or null for Debrief's default (CAP-32).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetTrackFrequenciesParams".
 */
export interface SetTrackFrequenciesParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  arrow_interval?: Duration | number | string | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  features: string[];
  /**
   * The plot's id.
   */
  item: string;
  label_interval?: Duration | number | string | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  symbol_interval?: Duration | number | string | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetViewParams".
 */
export interface SetViewParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The view's hash as last read.
   */
  hash: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  /**
   * The view; null to clear it.
   */
  view?: PlotView | null;
}
/**
 * Host to map: show this area (viewport).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SetViewportMessage".
 */
export interface SetViewportMessage {
  kind: "set_viewport";
  viewport: Viewport;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SharedState".
 */
export interface SharedState {
  selection: Selection;
  time: TimeState;
  viewport: Viewport;
}
/**
 * Host to annotation form: add an annotation, or change the one given (annotation and feature_id); the plot's period (time_range) and current time if known.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowAnnotationFormMessage".
 */
export interface ShowAnnotationFormMessage {
  /**
   * An annotation as the form describes it (show_annotation_form, save_annotation), as drawn on the map (annotation_drawn), or as changed on the map (edit_annotation).
   */
  annotation?: AnnotationSpec | null;
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time?: string | null;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "show_annotation_form";
  /**
   * The plot's period, so times can be entered as the analyst reads them (show_form) and the time window set within it (show_time); the time window to save (window_changed); or the period whose source the analyst chose (source_chosen).
   */
  time_range?: TimeRange | null;
}
/**
 * Host to Coverage: the open plot's coverage (coverage) and current time (time); none when no plot is open; or, with message alone, why what the analyst asked for was not done, leaving what is shown.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowCoverageMessage".
 */
export interface ShowCoverageMessage {
  /**
   * The open plot's coverage (show_coverage).
   */
  coverage?: CoverageReport | null;
  kind: "show_coverage";
  message?: string | null;
  time?: TimeState | null;
}
/**
 * Host to results: a tool's results gathered from a set of plots (cross_plot), each row naming its plot, which the analyst can open (CAP-30); plot_in_store, where it is saved, if it is (CAP-26); message, what became of saving it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowCrossPlotMessage".
 */
export interface ShowCrossPlotMessage {
  /**
   * A tool's results gathered from a set of plots, with every plot and what became of it (CAP-27, CAP-30).
   */
  cross_plot: CrossPlotResult;
  kind: "show_cross_plot";
  message?: string | null;
  /**
   * One plot, by its store and item.
   */
  plot_in_store?: PlotInStore | null;
}
/**
 * Host to map: ring these fixes of a track for the analyst to check (feature_id, fix_times), such as jumps found before they are removed, and perhaps draw the track as a change would leave it (preview), with a note (message); with no feature_id, take them away.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowFixesMessage".
 */
export interface ShowFixesMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  /**
   * The times of the fixes the map rings (show_fixes).
   */
  fix_times?: string[] | null;
  kind: "show_fixes";
  message?: string | null;
  /**
   * A track as a change would leave it, one position per fix, drawn beside it until the analyst applies or cancels the change (show_fixes).
   */
  preview?: LineStringGeometry | null;
}
/**
 * Host to form: show this tool's form (tool, selected_names, time_range of the plot, and current time if known).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowFormMessage".
 */
export interface ShowFormMessage {
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time?: string | null;
  kind: "show_form";
  selected_names: string[];
  /**
   * The plot's period, so times can be entered as the analyst reads them (show_form) and the time window set within it (show_time); the time window to save (window_changed); or the period whose source the analyst chose (source_chosen).
   */
  time_range?: TimeRange | null;
  tool: ToolDeclaration;
}
/**
 * How a tool describes itself to Debrief, agents and hooks (TL-04, TL-06).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolDeclaration".
 */
export interface ToolDeclaration {
  /**
   * Feature kinds from the taxonomy, or "*" for any (TL-06). Debrief offers a tool only if every selected item matches (TL-08).
   */
  applies_to: string[];
  /**
   * Short user-facing explanation of what the tool does (CAP-24).
   */
  explanation: string;
  /**
   * Any judgement the tool involves, shown on its form (CAP-24).
   */
  judgement?: string | null;
  max_selected?: number | null;
  min_selected?: number | null;
  /**
   * Dotted, unique across loaded libraries, for example core.smooth_track.
   */
  name: string;
  outputs: ToolOutputKindEnum[];
  parameters?: ParameterDeclaration[] | null;
  title: string;
  /**
   * When true, Debrief records the seed (SUB-20).
   */
  uses_randomness?: boolean | null;
  version: string;
}
/**
 * Map to host: show every feature hidden on the map (no members).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowHiddenMessage".
 */
export interface ShowHiddenMessage {
  kind: "show_hidden";
}
/**
 * Host to map: draw this plot (plot, plot_title, selection, and current time and viewport if known, and how many features are hidden); with revision_shown, an earlier revision of the plot, shown read-only.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowPlotMessage".
 */
export interface ShowPlotMessage {
  /**
   * How tracks outside the time window are drawn (CAP-29).
   */
  context_tracks?: ContextTracksEnum | null;
  /**
   * How many of the plot's features are hidden on the map (SUB-22), so the map can say so.
   */
  hidden_count?: number | null;
  kind: "show_plot";
  plot: DebriefFeatureCollection;
  plot_title: string;
  /**
   * The plot shown is an earlier revision, read-only (show_plot).
   */
  revision_shown?: RevisionShown | null;
  selection: Selection;
  time?: TimeState | null;
  viewport?: Viewport | null;
}
/**
 * Host to Plot browser: every plot of the analyst's catalogues as one set (browser), and the view the analyst left it in (browser_state), the first time; or, with message alone, what became of what the analyst asked (tags left out, and why), leaving what is shown (BRW-02, BRW-21); or, with sketch alone, the tracks of the plot it asked for (BRW-07); browser_focus, whether Focus is on (VS Code, BRW-37); set_run, how far a run across a set of plots has got (BRW-27).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowPlotsMessage".
 */
export interface ShowPlotsMessage {
  /**
   * Every plot the Plot browser shows, and what it says of them (show_plots).
   */
  browser?: BrowserView | null;
  /**
   * Whether the Plot browser's Focus is on: its editor group maximised, the Side Bar and Panel hidden (show_plots; VS Code, BRW-37).
   */
  browser_focus?: boolean | null;
  /**
   * The analyst's view of the Plot browser, its filters, sort and layout (BRW-16).
   */
  browser_state?: BrowserState | null;
  kind: "show_plots";
  message?: string | null;
  /**
   * How far a run of a tool across a set of plots has got (BRW-27).
   */
  set_run?: SetRunProgress | null;
  /**
   * A plot's tracks, simplified, for the Plot browser's map (BRW-07).
   */
  sketch?: PlotSketch | null;
}
/**
 * Host to results: show a tool's result (tool, result_title, result).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowResultsMessage".
 */
export interface ShowResultsMessage {
  kind: "show_results";
  result: ToolResult;
  result_title: string;
  tool: ToolDeclaration;
}
/**
 * Host to time controller: current time, its range being the time window shown (time), the plot's whole period (time_range), the window as saved in the plot (saved_window), how tracks outside the window are drawn (context_tracks) and whether the analyst's setting shows faint as visible (minimum_context_contrast); none when no plot is open.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowTimeMessage".
 */
export interface ShowTimeMessage {
  /**
   * How tracks outside the time window are drawn (CAP-29).
   */
  context_tracks?: ContextTracksEnum | null;
  kind: "show_time";
  /**
   * The analyst's setting that shows faint context tracks as visible, so the time controller can say so.
   */
  minimum_context_contrast?: boolean | null;
  /**
   * The time window as saved in the plot, so the time controller can say when the window shown differs from it (CAP-28).
   */
  saved_window?: TimeRange | null;
  time?: TimeState | null;
  /**
   * The plot's period, so times can be entered as the analyst reads them (show_form) and the time window set within it (show_time); the time window to save (window_changed); or the period whose source the analyst chose (source_chosen).
   */
  time_range?: TimeRange | null;
}
/**
 * Host to Timeline: what the Timeline lists (timeline_entries, in its order), the tracks a narrative entry can belong to (timeline_tracks), current time with the window shown (time), which plot it is (plot_id, so another plot is told from the same one changed) and whether the map shows the narrative entry at current time (narrative_on_map, left out meaning it does); none when no plot is open.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowTimelineMessage".
 */
export interface ShowTimelineMessage {
  kind: "show_timeline";
  /**
   * Whether the map shows the narrative entry current time is at beside its track (show_timeline, narrative_on_map_changed): the plot's PlotView.narrative_on_map; left out means it does.
   */
  narrative_on_map?: boolean | null;
  /**
   * Which plot is open, as its host knows it (show_timeline): a list read again for the same plot keeps the reader's place; another plot is read from current time.
   */
  plot_id?: string | null;
  time?: TimeState | null;
  /**
   * The Timeline's rows, in its order (show_timeline).
   */
  timeline_entries?: TimelineEntry[] | null;
  /**
   * The plot's tracks, which a narrative entry can belong to (show_timeline).
   */
  timeline_tracks?: ToteTrack[] | null;
}
/**
 * A track the analyst can put in the Tote, as the Tote view lists them.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteTrack".
 */
export interface ToteTrack {
  colour?: string | null;
  id: string;
  name: string;
}
/**
 * Host to bearing view: the plot's sensors and TMA solutions, the cuts of the sensor chosen, and the residuals of the solution shown (tma); none when no plot is open (CAP-21).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowTmaMessage".
 */
export interface ShowTmaMessage {
  kind: "show_tma";
  /**
   * What the bearing view shows (show_tma).
   */
  tma?: TmaView | null;
}
/**
 * What the host sends the bearing view (show_tma): the plot's sensors and solutions; the cuts of the sensor chosen, in time order; and, for the solution shown, its residuals. The view follows the Outline's selection (product owner, 27 Oct 2026): a solution, one of its legs or fixes shows the solution; a sensor, or some of its cuts, the sensor's coverage.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaView".
 */
export interface TmaView {
  /**
   * With a solution shown, every cut of its sensors shown on the map, in time order, rooted or not: the Bearing pane plots each measured bearing over the sensors' whole coverage, the calculated bearings and errors only where the solution is (product owner, 25 Oct 2026). Cuts hidden on the map are left out.
   */
  coverage?: TmaCut[] | null;
  cuts?: TmaCut[] | null;
  /**
   * The analyst's error cut-off, degrees, from their Debrief configuration (tma_error_cut_off; 3 by default): the Error pane is green while every residual counted is within it, pink otherwise.
   */
  error_cut_off?: number | null;
  /**
   * Something to choose in the view once, as a command or a walkthrough's step asks (CAP-25): a cut, a period and its first guess, or the cut with the largest residual. Not kept: the view shows it and the analyst carries on from there.
   */
  focus?: TmaFocus | null;
  /**
   * The tracks carrying the solution's sensors, with their courses, for the Course/Speed pane.
   */
  ownship?: TmaOwnship[] | null;
  /**
   * Which plot is open, as its host knows it.
   */
  plot_id?: string | null;
  /**
   * An earlier revision is shown read-only, so nothing can be changed.
   */
  read_only?: boolean | null;
  residuals?: TmaResiduals | null;
  /**
   * The sensor whose cuts are listed.
   */
  sensor_id?: string | null;
  sensors?: TmaSensorRow[] | null;
  /**
   * The solution shown: the one selected on the map or in the Outline, or chosen in the view.
   */
  solution_id?: string | null;
  solutions?: TmaSolutionRow[] | null;
  /**
   * What is shown, in one line, as the host says it (product owner, 27 Oct 2026): "Contact 1 solution, leg 2, fix at 10:38:00Z", "Towed array on BLUE ONE: 102 cuts".
   */
  title?: string | null;
}
/**
 * One cut, as the bearing view lists it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaCut".
 */
export interface TmaCut {
  /**
   * Its ambiguous twin, degrees true, where it has one.
   */
  ambiguous_bearing?: number | null;
  /**
   * The bearing recorded first, degrees true.
   */
  bearing: number;
  /**
   * The colour it is drawn in (its own, or its sensor's).
   */
  colour?: string | null;
  hidden?: boolean | null;
  /**
   * The cut's feature id.
   */
  id: string;
  label?: string | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  origin?: [number, number];
  /**
   * Its origin was worked out by Debrief (pinned when its track was split), not recorded by the source (round 3 review, 24 Oct 2026).
   */
  origin_derived?: boolean | null;
  /**
   * Which bearing the analyst kept, if resolved.
   */
  resolved?: SensorCutKeptEnum | null;
  /**
   * Its sensor's name.
   */
  sensor?: string | null;
  sensor_id: string;
  /**
   * The side of the host's course its first bearing is on, where it has a twin and the side can be told.
   */
  side?: SideEnum | null;
  time: string;
}
/**
 * What the bearing view chooses for the analyst, once (show_tma's focus): the cut at or nearest cut_time, current time moved to it; or the cuts in period, or cut_ids, the first guess's form opened for them if make; or, with a solution shown, the counted cut with the largest residual (largest), current time moved to it. The plot then has the keyboard (the form, if opened).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaFocus".
 */
export interface TmaFocus {
  /**
   * With make, the cuts the solution is to be rooted in, exactly: a run of cuts selected in the Outline (product owner, 27 Oct 2026).
   */
  cut_ids?: string[] | null;
  /**
   * Choose the cut at or nearest this time.
   */
  cut_time?: string | null;
  /**
   * Choose the cut counted in the RMS with the largest residual.
   */
  largest?: boolean | null;
  /**
   * With period or cut_ids, open the first guess's form (TMA solution from cuts…).
   */
  make?: boolean | null;
  /**
   * Choose the cuts in this period, ends included, as the period.
   */
  period?: TimeRange | null;
}
/**
 * A track carrying the solution's sensors (ownship): its course over the period the Bearings view shows, for the Course/Speed pane (product owner, 25 Oct 2026). Its courses as logged at its fixes, thinned to at most a few thousand.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaOwnship".
 */
export interface TmaOwnship {
  colour?: string | null;
  /**
   * Its course at each of those times, degrees true: as logged, else as its fixes imply (product owner, 28 Oct 2026).
   */
  courses: number[];
  /**
   * The track's feature id.
   */
  id: string;
  name: string;
  /**
   * Its speed at each of those times, metres a second: as logged, else as its fixes imply (product owner, 28 Oct 2026), for the Course/Speed pane's ownship speed.
   */
  speeds?: number[] | null;
  times: string[];
}
/**
 * A solution's bearing residuals (debrief/tma_residuals): a row per rooted cut in time order, and the RMS error of those counted.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaResiduals".
 */
export interface TmaResiduals {
  /**
   * How many residuals the RMS counts.
   */
  counted: number;
  /**
   * How many cuts are taken from an origin Debrief worked out.
   */
  derived_origins?: number | null;
  /**
   * How many cuts the analyst left out.
   */
  excluded: number;
  /**
   * How many rooted cuts are hidden on the map: left out of the residuals and the RMS until shown again (legacy's "only plot visible data"; product owner, 25 Oct 2026).
   */
  hidden?: number | null;
  /**
   * How many ambiguous cuts use the bearing nearer the solution.
   */
  nearer_side?: number | null;
  /**
   * The root mean square of the residuals counted (degrees): every rooted cut with a residual, less those left out. Left out when none is counted.
   */
  rms?: number | null;
  rows: TmaResidualRow[];
  solution_id: string;
  /**
   * How many rooted cuts give no residual: outside their host's fixes, or outside the solution's, or no longer in the plot.
   */
  without: number;
}
/**
 * One rooted cut's residual: its measured bearing less the bearing from its origin to where the solution was at its time, within plus or minus 180 degrees, as legacy Doublet.calculateBearingError.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaResidualRow".
 */
export interface TmaResidualRow {
  /**
   * Its ambiguous twin, degrees true, where it has one.
   */
  ambiguous_bearing?: number | null;
  /**
   * The bearing recorded first, degrees true.
   */
  bearing: number;
  /**
   * The bearing from its origin to the solution at its time, along the geodesic.
   */
  calculated?: number | null;
  /**
   * The colour it is drawn in (its own, or its sensor's).
   */
  colour?: string | null;
  /**
   * Left out of the RMS error by the analyst.
   */
  excluded?: boolean | null;
  hidden?: boolean | null;
  /**
   * The cut's feature id.
   */
  id: string;
  label?: string | null;
  /**
   * Which leg of the solution it falls in, from 1.
   */
  leg?: number | null;
  /**
   * The bearing measured: the one kept, the cut's only one, or, for an ambiguous cut not yet resolved, the one nearer the solution (nearer_side), which the view says.
   */
  measured?: number | null;
  /**
   * True for an ambiguous cut not yet resolved: measured is the bearing nearer the solution, chosen afresh as it moves (product owner, 24 Oct 2026).
   */
  nearer_side?: boolean | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  origin?: [number | null, number | null];
  /**
   * Its origin was worked out by Debrief (pinned when its track was split), not recorded by the source (round 3 review, 24 Oct 2026).
   */
  origin_derived?: boolean | null;
  /**
   * An ambiguous cut not yet resolved: its other bearing (the one not measured) less calculated, degrees, within (-180, 180]. Drawn faint and never counted, so the analyst can pick a side from the plot (product owner, 25 Oct 2026).
   */
  other_residual?: number | null;
  /**
   * measured less calculated, degrees, within (-180, 180]; left out where there is none.
   */
  residual?: number | null;
  /**
   * Which bearing the analyst kept, if resolved.
   */
  resolved?: SensorCutKeptEnum | null;
  /**
   * Its sensor's name.
   */
  sensor?: string | null;
  sensor_id: string;
  /**
   * The side of the host's course its first bearing is on, where it has a twin and the side can be told.
   */
  side?: SideEnum | null;
  time: string;
  /**
   * Which of the cut's bearings measured is.
   */
  used?: SensorCutKeptEnum | null;
}
/**
 * A sensor whose cuts the bearing view can list.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSensorRow".
 */
export interface TmaSensorRow {
  /**
   * How many of them are still ambiguous.
   */
  ambiguous?: number | null;
  colour?: string | null;
  /**
   * How many cuts it has.
   */
  cuts: number;
  /**
   * The name of the track carrying it.
   */
  host?: string | null;
  id: string;
  name: string;
}
/**
 * A TMA solution in the plot, as the bearing view lists it and draws it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSolutionRow".
 */
export interface TmaSolutionRow {
  colour?: string | null;
  contact: string;
  /**
   * Its course at each fix, degrees true: its DR legs' courses, for the Bearings view's Course/Speed pane (product owner, 25 Oct 2026).
   */
  courses?: number[] | null;
  /**
   * How many cuts it is rooted in.
   */
  cuts: number;
  id: string;
  leg_starts?: string[] | null;
  name: string;
  period: TimeRange;
  /**
   * Its speed at each fix, metres a second, for the Course/Speed pane.
   */
  speeds?: number[] | null;
  /**
   * Its fixes' times, for the view to place it as a drag moves it.
   */
  times?: string[] | null;
}
/**
 * Host to Tote: the tracks that can be chosen (tote_tracks), which are chosen (tote_view) and the values at current time (tote), any of them; none when no plot is open.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ShowToteMessage".
 */
export interface ShowToteMessage {
  kind: "show_tote";
  /**
   * The Tote's values at current time (show_tote).
   */
  tote?: ToteResult | null;
  /**
   * The plot's tracks, which the analyst can choose from for the Tote (show_tote).
   */
  tote_tracks?: ToteTrack[] | null;
  /**
   * Which tracks the Tote compares, as saved in the plot (show_tote, set_tote) or as the analyst chose (tote_changed).
   */
  tote_view?: ToteView | null;
}
/**
 * The Tote at one time: the primary's own measures, and each secondary's measures relative to the primary and its own, as debrief/tote returns them and the Tote view shows them.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteResult".
 */
export interface ToteResult {
  group: MeasureGroup;
  /**
   * The definitions of the group's measures, in its order.
   */
  measures: MeasureDefinition[];
  /**
   * What the analyst should know about the Tote as a whole, such as a measure group chosen that this plot's study does not have (core is shown instead).
   */
  note?: string | null;
  primary?: ToteRow | null;
  /**
   * One per secondary, in the order chosen.
   */
  rows: ToteRow[];
  /**
   * The time the values are for.
   */
  time: string;
}
/**
 * One track in the Tote at current time.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteRow".
 */
export interface ToteRow {
  /**
   * The track's colour, lower-case hex, to key the row to the map.
   */
  colour?: string | null;
  name?: string | null;
  /**
   * Why there are no values, for the analyst, such as "Starts 09:30:00Z".
   */
  note?: string | null;
  status: ToteRowStatusEnum;
  /**
   * The track's feature id.
   */
  track: string;
  values?: MeasureValue[] | null;
}
/**
 * Plot browser to host: sketch this plot's tracks (plot_in_store), read from its plot file, for the map (BRW-07). The host answers with show_plots carrying sketch; the browser keeps it (BRW-30).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SketchAskedMessage".
 */
export interface SketchAskedMessage {
  kind: "sketch_asked";
  /**
   * One plot, by its store and item.
   */
  plot_in_store: PlotInStore;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SmoothTrackParams".
 */
export interface SmoothTrackParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  period?: TimeRange | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  window: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SmoothingPreviewParams".
 */
export interface SmoothingPreviewParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  period?: TimeRange | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  window: number;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SmoothingPreviewReply".
 */
export interface SmoothingPreviewReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  feature: string;
  /**
   * The most any moved.
   */
  largest: Length;
  /**
   * When; null if none moved.
   */
  largest_time?: string | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * How many fixes moved.
   */
  moved: number;
  preview: LineStringGeometry;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The words for it.
   */
  summary: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SmoothingReply".
 */
export interface SmoothingReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * The most any moved.
   */
  largest?: Length | null;
  /**
   * When; null if none moved.
   */
  largest_time?: string | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * How many fixes moved.
   */
  moved?: number | null;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The words for it.
   */
  summary?: string | null;
}
/**
 * What smoothing did, or would do.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SmoothingSummary".
 */
export interface SmoothingSummary {
  /**
   * The most any moved.
   */
  largest?: Length | null;
  /**
   * When; null if none moved.
   */
  largest_time?: string | null;
  /**
   * How many fixes moved.
   */
  moved?: number | null;
  /**
   * The words for it.
   */
  summary?: string | null;
}
/**
 * Coverage to host: the analyst chose which source supplies a period of a track (feature_id, time_range, source), as one recorded step (CAP-09).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SourceChosenMessage".
 */
export interface SourceChosenMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "source_chosen";
  /**
   * A track in a catalogue item (source_chosen, link_changed).
   */
  source: SourceTrackRef;
  /**
   * The plot's period, so times can be entered as the analyst reads them (show_form) and the time window set within it (show_time); the time window to save (window_changed); or the period whose source the analyst chose (source_chosen).
   */
  time_range: TimeRange;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "SplitTrackParams".
 */
export interface SplitTrackParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  at: string;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * @minItems 2
   * @maxItems 2
   */
  names?: [string, string] | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacAsset".
 */
export interface StacAsset {
  "debrief:asset_kind": AssetKindEnum;
  /**
   * Required for sources (SUB-11).
   */
  "debrief:content_hash"?: string | null;
  href: string;
  /**
   * The asset's key in the item's assets object; not written inside the asset.
   */
  key: string;
  roles?: string[] | null;
  title?: string | null;
  /**
   * Media type.
   */
  type?: string | null;
  [k: string]: unknown;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacAsset__identifier_optional".
 */
export interface StacAsset1 {
  "debrief:asset_kind": AssetKindEnum;
  /**
   * Required for sources (SUB-11).
   */
  "debrief:content_hash"?: string | null;
  href: string;
  /**
   * The asset's key in the item's assets object; not written inside the asset.
   */
  key?: string;
  roles?: string[] | null;
  title?: string | null;
  /**
   * Media type.
   */
  type?: string | null;
  [k: string]: unknown;
}
/**
 * A static, file-based STAC catalogue (SUB-15). Holds one protection level (SEC-02).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacCatalog".
 */
export interface StacCatalog {
  /**
   * The newest data-file schema this catalogue holds (SUB-35).
   */
  "debrief:schema_version": string;
  description: string;
  id: string;
  links: StacLink[];
  stac_extensions?: string[] | null;
  stac_version: string;
  title?: string | null;
  type: CatalogTypeEnum;
}
/**
 * Parent links are authoritative; child links are a hint only and are never trusted (SUB-23).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacLink".
 */
export interface StacLink {
  href: string;
  rel: string;
  title?: string | null;
  /**
   * Media type.
   */
  type?: string | null;
}
/**
 * A STAC item. A plot is the item's "plot" asset (SUB-05, SUB-06).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacItem".
 */
export interface StacItem {
  assets: {
    [k: string]: StacAsset1;
  };
  /**
   * @minItems 4
   * @maxItems 4
   */
  bbox?: [number, number, number, number];
  geometry?: PointGeometry | LineStringGeometry | PolygonGeometry | null;
  id: string;
  links: StacLink[];
  properties: StacItemProperties;
  stac_extensions?: string[] | null;
  stac_version: string;
  type: ItemTypeEnum;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StacItemProperties".
 */
export interface StacItemProperties {
  /**
   * When the item came into the catalogue (STAC common metadata): by import, as a received plot file, or as a copy. Items that came in after a plot can be new data for it (CAP-10).
   */
  created?: string | null;
  /**
   * Null when start_datetime and end_datetime are given.
   */
  datetime?: string | null;
  /**
   * The periods each of the item's tracks has data for (CAP-08), so a catalogue's coverage is read from its items alone. Derived at each change, never authoritative.
   */
  "debrief:coverage"?: TrackCoverage[] | null;
  /**
   * The catalogue items the plot's tracks take data from now, each at every revision a period of it was read at (CAP-12), from its tracks' supplies. Derived at each change, never authoritative.
   */
  "debrief:drawn_from"?: ItemRef[] | null;
  /**
   * Whether the item came in by importing source files: its history starts with a record naming the files it read. Only such items can be new data for a plot (CAP-10; decision, product owner, 16 Oct 2026). Derived at each change, never authoritative.
   */
  "debrief:imported"?: boolean | null;
  /**
   * What the item is (CAP-26). Left out, it is a plot, as every item was before results could be saved.
   */
  "debrief:item_kind"?: ItemKindEnum | null;
  /**
   * The step_hash of the first step of the item's history: items that share it are copies of one plot, forked where their histories part (CAP-10). Derived at each change, never authoritative.
   */
  "debrief:origin"?: string | null;
  /**
   * A saved result's parents: each plot it was gathered from, by catalogue and item, at the revision it ran at (its content hash then), so the result is traced to exactly what produced it (CAP-26, CAP-27). Authoritative (SUB-23): a plot's children are found by walking the catalogues for items naming it here, never from a link it holds.
   */
  "debrief:parents"?: ItemRef[] | null;
  /**
   * Platform names, for catalogue search (SUB-16).
   */
  "debrief:participants"?: string[] | null;
  /**
   * The content hash of the item's plot, its whole-plot details included, so any recorded change to the item is a new revision (CAP-12). Derived at each change, never authoritative, as the extent is.
   */
  "debrief:revision"?: string | null;
  /**
   * Every revision the item's history has had, each as the 16 symbols an image ID names it by (the first 80 bits of the content hash after each step, in Crockford's base 32), so an exported image is traced to its plot from the catalogue's items alone, never reading a plot that never had its revision (SUB-25). Derived at each change, never authoritative.
   */
  "debrief:revisions"?: string[] | null;
  "debrief:schema_version": string;
  /**
   * Short labels the analysts gave the plot, to group and gather plots of relevance (BRW-17), shared through the catalogue. Each one or more characters and at most 40, without spaces at either end; no two the same ignoring case. Catalogue metadata: a change to them is not a revision, flags no product and is not a step in the plot's history (BRW-18, CAP-12).
   */
  "debrief:tags"?: string[] | null;
  /**
   * Who last changed the item's tags, and when (BRW-42).
   */
  "debrief:tags_changed"?: TagsChanged | null;
  /**
   * The run's variables, as its source gives them in `;;VAR:` lines, in file order (CAP-39), so plots of one trial can be told apart, sorted and grouped, and a cross-plot result carries them (CAP-40). The source's, as the title is: catalogue metadata, not a step in the plot's history. No two of one name, ignoring case.
   */
  "debrief:variables"?: RunVariable[] | null;
  description?: string | null;
  end_datetime?: string | null;
  start_datetime?: string | null;
  title?: string | null;
  [k: string]: unknown;
}
/**
 * A host's image stamped with its ID and the export recorded, given back to write.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StampedImage".
 */
export interface StampedImage {
  id: string;
  image: string;
  /**
   * Where the export is recorded; null for nowhere.
   */
  logged?: ExportLoggedEnum | null;
  note?: string | null;
  recorded: boolean;
  revision: string;
  short: string;
}
/**
 * A store in the analyst's configuration.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StoreListed".
 */
export interface StoreListed {
  id: string;
  read_only: boolean;
  title: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "StoresReply".
 */
export interface StoresReply {
  stores: StoreListed[];
}
/**
 * Plot browser to host: rename this tag (tag_name) to tag_renamed_to, or remove it if that is left out, in every plot of the writable catalogues, ignoring case, once the analyst agreed to how many it changes (BRW-22). Not a step in any plot's history (BRW-18). The host answers with show_plots, and with message saying what changed.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TagRenameAskedMessage".
 */
export interface TagRenameAskedMessage {
  kind: "tag_rename_asked";
  /**
   * A tag, as the analyst spelt it (tag_rename_asked).
   */
  tag_name: string;
  /**
   * A tag's new name; left out, the tag is removed (tag_rename_asked).
   */
  tag_renamed_to?: string | null;
}
/**
 * A plot whose tags changed, and the tags it holds now.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TaggedPlot".
 */
export interface TaggedPlot {
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
  tags: string[];
}
/**
 * Plot browser to host: add tags_added to and remove tags_removed from these plots (plots), ignoring case: not a step in any plot's history (BRW-18, BRW-19). The host answers with show_plots.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TagsAskedMessage".
 */
export interface TagsAskedMessage {
  kind: "tags_asked";
  /**
   * Plots, each by its store and item (tags_asked, set_run_asked).
   */
  plots: PlotInStore[];
  /**
   * Tags to add (tags_asked).
   */
  tags_added?: string[] | null;
  /**
   * Tags to remove (tags_asked).
   */
  tags_removed?: string[] | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TagsReply".
 */
export interface TagsReply {
  changed: TaggedPlot[];
  left_out: PlotLeftOut[];
}
/**
 * Coverage to host: take the new data in this item into the plot (item_revision), as one recorded step (CAP-11).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TakeAskedMessage".
 */
export interface TakeAskedMessage {
  /**
   * The item, at the revision the analyst saw (take_asked, dismiss_asked).
   */
  item_revision: ItemRevision;
  kind: "take_asked";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TakeNewDataParams".
 */
export interface TakeNewDataParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The plot's id.
   */
  item: string;
  source: ItemAsked;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TakeNewDataReply".
 */
export interface TakeNewDataReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * Why nothing was taken.
   */
  message?: string | null;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The step taking it.
   */
  step?: number | null;
}
/**
 * Map to host: the analyst moved current time (time).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimeChangedMessage".
 */
export interface TimeChangedMessage {
  kind: "time_changed";
  time: TimeState;
}
/**
 * Timeline to host: the analyst chose an entry (feature_id, the entry's id): move current time to it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TimelineChosenMessage".
 */
export interface TimelineChosenMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "timeline_chosen";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaChangeReply".
 */
export interface TmaChangeReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature?: string | null;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The solution's residuals after the change.
   */
  residuals?: TmaResiduals | null;
}
/**
 * Bearing view to host: the analyst chose a sensor, to list its cuts, or a solution, to show its residuals (feature_id).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaChosenMessage".
 */
export interface TmaChosenMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_chosen";
}
/**
 * Bearing view to host: make a TMA solution as asked (tma_request: the cuts, and a first guess by form), as one recorded step (CAP-21; product owner, 24 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaCreateMessage".
 */
export interface TmaCreateMessage {
  kind: "tma_create";
  /**
   * A TMA solution asked for (tma_create, tma_guess, tma_guessed).
   */
  tma_request: TmaRequest;
}
/**
 * A TMA solution asked for (CAP-21; product owner, 24 Oct 2026), from the bearing view's form, two clicks on the map, or an agent (debrief/tma_create): the cuts to root it in (sensor_ids and a period, or cut_ids), and a first guess, either by form (a range on the first cut's bearing, a course and a speed) or by two positions (on the first cut's line and on the last's; the course and speed follow). Made as one recorded, undoable step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaRequest".
 */
export interface TmaRequest {
  /**
   * The solution track's colour, lower-case hex RGB; left out, Debrief's TMA colour.
   */
  colour?: string | null;
  /**
   * The contact's name; left out, the next of "Contact 1", "Contact 2"...
   */
  contact?: string | null;
  /**
   * First guess by form: the solution's course.
   */
  course?: Angle | null;
  /**
   * Or the cuts to root it in, by feature id.
   */
  cut_ids?: string[] | null;
  /**
   * First guess by form, where the first cut is ambiguous and unresolved: which of its bearings the range is along. Left out, the one kept, else the bearing recorded first.
   */
  first_bearing?: SensorCutKeptEnum | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  first_position?: [number, number];
  /**
   * @minItems 2
   * @maxItems 2
   */
  last_position?: [number, number];
  /**
   * The solution track's name; left out, the contact's with "solution".
   */
  name?: string | null;
  /**
   * The cuts whose times fall in it, ends included, of the sensors named.
   */
  period?: TimeRange | null;
  /**
   * First guess by form: how far along the first cut's bearing, from where it was taken, the solution starts.
   */
  range?: Length | null;
  /**
   * The sensors whose cuts in the period it is rooted in.
   */
  sensor_ids?: string[] | null;
  /**
   * First guess by form: the solution's speed.
   */
  speed?: Speed | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  start_position?: [number, number];
}
/**
 * A TmaRequest, in request or as the parameters themselves.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaCreateParams".
 */
export interface TmaCreateParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The solution track's colour, lower-case hex RGB; left out, Debrief's TMA colour.
   */
  colour?: string | null;
  /**
   * The contact's name; left out, the next of "Contact 1", "Contact 2"...
   */
  contact?: string | null;
  /**
   * First guess by form: the solution's course.
   */
  course?: Angle | null;
  /**
   * Or the cuts to root it in, by feature id.
   */
  cut_ids?: string[] | null;
  /**
   * First guess by form, where the first cut is ambiguous and unresolved: which of its bearings the range is along. Left out, the one kept, else the bearing recorded first.
   */
  first_bearing?: SensorCutKeptEnum | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  first_position?: [number | null, number | null];
  /**
   * The plot's id.
   */
  item: string;
  /**
   * @minItems 2
   * @maxItems 2
   */
  last_position?: [number | null, number | null];
  /**
   * The solution track's name; left out, the contact's with "solution".
   */
  name?: string | null;
  /**
   * The cuts whose times fall in it, ends included, of the sensors named.
   */
  period?: TimeRange | null;
  /**
   * First guess by form: how far along the first cut's bearing, from where it was taken, the solution starts.
   */
  range?: Length | null;
  request?: TmaRequest | null;
  /**
   * The sensors whose cuts in the period it is rooted in.
   */
  sensor_ids?: string[] | null;
  /**
   * First guess by form: the solution's speed.
   */
  speed?: Speed | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  start_position?: [number | null, number | null];
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaCreateReply".
 */
export interface TmaCreateReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  changed: boolean;
  /**
   * The feature made or changed.
   */
  feature: string;
  /**
   * The features made (the parts of a split track).
   */
  features?: string[] | null;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What the step's record says beyond its name.
   */
  notes?: string[] | null;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  /**
   * The solution's residuals after the change.
   */
  residuals: TmaResiduals;
}
/**
 * Bearing view to host: the analyst set their error cut-off (error_cut_off, degrees): remember it in their Debrief configuration (product owner, 25 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaCutOffMessage".
 */
export interface TmaCutOffMessage {
  /**
   * The analyst's error cut-off, degrees (tma_cut_off).
   */
  error_cut_off: number;
  kind: "tma_cut_off";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaExcludeCutParams".
 */
export interface TmaExcludeCutParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  cut_ids: string[];
  excluded?: boolean | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Bearing view to host: leave these rooted cuts out of the solution's RMS error (excluded true), or count them again (excluded false) (feature_id, the solution; cut_ids), as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaExcludeMessage".
 */
export interface TmaExcludeMessage {
  /**
   * The rooted cuts left out of a solution's RMS error, or counted again (tma_exclude).
   */
  cut_ids: string[];
  /**
   * Whether the cuts are left out (tma_exclude).
   */
  excluded: boolean;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_exclude";
}
/**
 * Host to map: the analyst asked to make a TMA solution by two clicks (tma_request: the cuts), one on the first cut's line and one on the last's; with no tma_request, stop asking.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaGuessMessage".
 */
export interface TmaGuessMessage {
  kind: "tma_guess";
  /**
   * A TMA solution asked for (tma_create, tma_guess, tma_guessed).
   */
  tma_request?: TmaRequest | null;
}
/**
 * Map to host: the two clicks made (tma_request, with first_position and last_position), so the solution is made as one recorded step; with no tma_request, the analyst cancelled.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaGuessedMessage".
 */
export interface TmaGuessedMessage {
  kind: "tma_guessed";
  /**
   * A TMA solution asked for (tma_create, tma_guess, tma_guessed).
   */
  tma_request?: TmaRequest | null;
}
/**
 * Host to bearing view: the solution asked for was made (feature_id), so the first guess's form closes; or, with message alone, why it was not, the form left open.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaMadeMessage".
 */
export interface TmaMadeMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id?: string | null;
  kind: "tma_made";
  message?: string | null;
}
/**
 * Bearing view to host: the analyst right-clicked a dot in the Bearings view's plot: the Outline's menu for it (feature_id: the cut, or the solution for one of its fixes; current_time: the dot's time), whose entries include splitting the solution there and selecting it (product owner, 29 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaMenuMessage".
 */
export interface TmaMenuMessage {
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time: string;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_menu";
}
/**
 * Bearing view to host: which of the plot's panes show (panes_shown: bearing, error, course), when the page starts and when the analyst toggles one, so the same panes show wherever Bearings is next opened: in the panel or popped out into an editor tab or window of its own (product owner, 28 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaPanesMessage".
 */
export interface TmaPanesMessage {
  kind: "tma_panes";
  /**
   * The panes the Bearings view's plot shows, of bearing, error and course (tma_panes).
   */
  panes_shown: string[];
}
/**
 * Bearing view to host: the plot as last drawn, CSS pixels (plot_height; pane_widths, left to right), so the host knows whether it is big enough to read; the integration suite asserts it in VS Code's panel (product owner, 25 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaPlotDrawnMessage".
 */
export interface TmaPlotDrawnMessage {
  kind: "tma_plot_drawn";
  /**
   * The width of each pane the Bearings view's plot shows, left to right, CSS pixels (tma_plot_drawn).
   */
  pane_widths: number[];
  /**
   * The height of the Bearings view's plot, its panes' time axis, CSS pixels (tma_plot_drawn).
   */
  plot_height: number;
}
/**
 * Map to host, and host to bearing view: a TMA solution as a drag on the map now leaves it (feature_id, preview: one position per fix), so its residuals are worked out again as it moves; with no preview, the drag ended or was put back.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaPreviewMessage".
 */
export interface TmaPreviewMessage {
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_preview";
  /**
   * A track as a change would leave it, one position per fix, drawn beside it until the analyst applies or cancels the change (show_fixes).
   */
  preview?: LineStringGeometry | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaResidualsParams".
 */
export interface TmaResidualsParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaResidualsReply".
 */
export interface TmaResidualsReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  residuals: TmaResiduals;
}
/**
 * Bearing view to host: keep the sides of the cuts boxed in the Bearing pane with Select bearings on (resolution: keep bearing, cut_ids and other_cut_ids), as one recorded step, as debrief/resolve_ambiguity does (product owner, 28 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaResolveMessage".
 */
export interface TmaResolveMessage {
  kind: "tma_resolve";
  /**
   * The sides of the cuts boxed in the Bearings plot to keep (tma_resolve).
   */
  resolution: AmbiguityResolution;
}
/**
 * Bearing view to host: the analyst clicked a dot in the Bearings view's plot: select this feature (feature_id: the cut, or the solution for one of its fixes) in the Outline and on the map, and move current time to it (current_time) (product owner, 25 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSelectMessage".
 */
export interface TmaSelectMessage {
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time: string;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_select";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSplitLegParams".
 */
export interface TmaSplitLegParams {
  /**
   * Who made the change, recorded in provenance (SUB-24).
   */
  agent: AgentRef;
  /**
   * The analyst agreed to writing a newer schema into the catalogue (SUB-35).
   */
  allow_newer_schema?: boolean | null;
  at: string;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  feature: string;
  /**
   * The plot's id.
   */
  item: string;
  join?: boolean | null;
  side?: SplitSideEnum | null;
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * Bearing view to host: split the solution into legs at this time (feature_id, the solution; current_time), as one recorded step.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSplitMessage".
 */
export interface TmaSplitMessage {
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time: string;
  /**
   * The narrative entry the Timeline chose, changes or deletes, the annotation a form changes or deletes, the annotation or track the map asks to change, or the track whose fixes it rings or the analyst chose.
   */
  feature_id: string;
  kind: "tma_split";
}
/**
 * Bearing view to host: suggest a first guess for these cuts (tma_request: the cuts, as the first guess's form has them), by batch least squares (debrief/tma_suggest; CAP-21 as amended, product owner, 18 Nov 2026). Reading only.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSuggestMessage".
 */
export interface TmaSuggestMessage {
  kind: "tma_suggest";
  /**
   * A TMA solution asked for (tma_create, tma_guess, tma_guessed).
   */
  tma_request: TmaRequest;
}
/**
 * The cuts to suggest a first guess for (a TmaRequest's sensor_ids and period, or cut_ids), in request or as the parameters themselves.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSuggestParams".
 */
export interface TmaSuggestParams {
  /**
   * Who is asking; a method that changes the plot records it (SUB-24).
   */
  agent?: AgentRef | null;
  /**
   * The base the caller last saw; left out, the change is not checked against one.
   */
  base?: PlotBase | null;
  /**
   * The solution track's colour, lower-case hex RGB; left out, Debrief's TMA colour.
   */
  colour?: string | null;
  /**
   * The contact's name; left out, the next of "Contact 1", "Contact 2"...
   */
  contact?: string | null;
  /**
   * First guess by form: the solution's course.
   */
  course?: Angle | null;
  /**
   * Or the cuts to root it in, by feature id.
   */
  cut_ids?: string[] | null;
  /**
   * First guess by form, where the first cut is ambiguous and unresolved: which of its bearings the range is along. Left out, the one kept, else the bearing recorded first.
   */
  first_bearing?: SensorCutKeptEnum | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  first_position?: [number | null, number | null];
  /**
   * The plot's id.
   */
  item: string;
  /**
   * @minItems 2
   * @maxItems 2
   */
  last_position?: [number | null, number | null];
  /**
   * The solution track's name; left out, the contact's with "solution".
   */
  name?: string | null;
  /**
   * The cuts whose times fall in it, ends included, of the sensors named.
   */
  period?: TimeRange | null;
  /**
   * First guess by form: how far along the first cut's bearing, from where it was taken, the solution starts.
   */
  range?: Length | null;
  request?: TmaRequest | null;
  /**
   * The sensors whose cuts in the period it is rooted in.
   */
  sensor_ids?: string[] | null;
  /**
   * First guess by form: the solution's speed.
   */
  speed?: Speed | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  start_position?: [number | null, number | null];
  /**
   * The store's id in the analyst's configuration.
   */
  store: string;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSuggestReply".
 */
export interface TmaSuggestReply {
  /**
   * Where the plot's history stands now.
   */
  base: PlotBase;
  /**
   * How many steps the history holds.
   */
  latest: number;
  /**
   * What opening the plot had to repair after a crash, for the analyst (NFR-10).
   */
  recovered: string[];
  suggestion: TmaSuggestion;
}
/**
 * A first guess suggested for a TMA solution (debrief/tma_suggest; CAP-21 as amended, design note docs/notes/tma-suggested-first-guess.md): batch least squares over the cuts asked for, one course at one speed, as gitma2's. Never a solution: it fills the first guess's form, and the analyst makes and fits the solution as before. Offered only where the cuts settle the range (determined); otherwise note says why and the form keeps Debrief's guess.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSuggestion".
 */
export interface TmaSuggestion {
  /**
   * Degrees true. Given when determined.
   */
  course?: number | null;
  /**
   * How many cuts the fit used: those shown, with an origin.
   */
  cuts: number;
  /**
   * Whether the cuts settle the range: two standard deviations of it within half of it, and the fit converged. Without a change of the ownship's course or speed in the period they seldom do.
   */
  determined: boolean;
  /**
   * What the view says of it, in the analyst's words.
   */
  note: string;
  /**
   * Metres along the first cut's bearing, from where it was taken, to the target then, as the form's range. Given when determined.
   */
  range?: number | null;
  /**
   * Two standard deviations of the range at the first cut, metres; left out where the fit says nothing of range.
   */
  range_spread?: number | null;
  /**
   * The fit's RMS error, degrees.
   */
  rms?: number | null;
  /**
   * Metres a second. Given when determined.
   */
  speed?: number | null;
  /**
   * @minItems 2
   * @maxItems 2
   */
  start_position?: [number, number];
}
/**
 * Host to bearing view: the first guess suggested (suggestion), to fill the form where it is determined and to say its note; or, with message alone, why none could be (cuts ambiguous and unresolved, too few).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaSuggestedMessage".
 */
export interface TmaSuggestedMessage {
  kind: "tma_suggested";
  message?: string | null;
  /**
   * A first guess suggested for a TMA solution (tma_suggested; debrief/tma_suggest).
   */
  suggestion?: TmaSuggestion | null;
}
/**
 * Bearing view to host: move current time to this cut's time (current_time), so the map emphasises it.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "TmaTimeAskedMessage".
 */
export interface TmaTimeAskedMessage {
  /**
   * Current time from shared state, which a tool form offers for its time fields.
   */
  current_time: string;
  kind: "tma_time_asked";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolsForSelectionParams".
 */
export interface ToolsForSelectionParams {
  /**
   * The selection's feature kinds.
   */
  kinds: string[];
  /**
   * Only the tools that can run on a set of plots, giving results and changing no plot (CAP-26).
   */
  set_of_plots?: boolean | null;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToolsForSelectionReply".
 */
export interface ToolsForSelectionReply {
  /**
   * The tools on offer, by name, in the order declared (TL-08).
   */
  tools: string[];
}
/**
 * Tote to host: the analyst chose a primary, added or removed a secondary, chose a measure group, or turned the map's lines on or off; save it in the plot (tote_view).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteChangedMessage".
 */
export interface ToteChangedMessage {
  kind: "tote_changed";
  /**
   * Which tracks the Tote compares, as saved in the plot (show_tote, set_tote) or as the analyst chose (tote_changed).
   */
  tote_view: ToteView;
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ToteParams".
 */
export interface ToteParams {
  item: string;
  /**
   * An earlier revision shown read-only.
   */
  revision?: string | null;
  store: string;
  time: string;
  /**
   * Which tracks; left out, the plot's island says.
   */
  tote?: ToteView | null;
}
/**
 * Timeline to host: the analyst pressed Undo (Ctrl+Z; Cmd+Z on macOS) with focus in the Timeline but not in a text box: undo the plot's last step, as the map, Outline and History do (decision, product owner, 15 Oct 2026).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "UndoAskedMessage".
 */
export interface UndoAskedMessage {
  kind: "undo_asked";
}
/**
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "UserConfig".
 */
export interface UserConfig {
  /**
   * Version of this file's layout: 1 while it holds only stores; 2 once it holds track_import_mode; 3 once it holds narrative_import; 4 once it holds tma_error_cut_off; 5 once it holds favourites. An earlier Debrief cannot read a later layout.
   */
  config_version: number;
  /**
   * The plots the analyst marked as favourites in the Plot browser (BRW-23), by catalogue and item id. Personal: kept here and never in a catalogue. A favourite whose plot can no longer be found is kept, and left out of what the browser shows (BRW-24).
   */
  favourites?: FavouritePlot[] | null;
  /**
   * The analyst's last answers to the questions asked before a Word or PDF narrative is read into a plot, one set for each dialect, so they are offered again next time and confirmed with one key (CAP-19; product owner, 15 Oct 2026). User state, kept here and never in a catalogue or a plot file; importers are given the answers.
   */
  narrative_import?: NarrativeImportAnswers[] | null;
  /**
   * Known stores, in the order the analyst sees them (SUB-17).
   */
  stores: KnownStore[];
  /**
   * The Bearings view's error cut-off, degrees (CAP-21; product owner, 25 Oct 2026): its Error pane is green while every residual counted is within it and pink otherwise, as legacy Debrief's Stacked Dots shaded it. Left out, 3 degrees, legacy's default. The analyst's preference, kept here and never in a catalogue or a plot file.
   */
  tma_error_cut_off?: number | null;
  /**
   * How tracks imported are plotted, over the ground or by dead reckoning: ask (the default, also when left out), or otg or dr once the analyst chose "Use this choice for future imports" (CAP-01). The analyst may clear it, to be asked again.
   */
  track_import_mode?: TrackImportModeEnum | null;
}
/**
 * Map to host: the analyst panned or zoomed (viewport).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "ViewportChangedMessage".
 */
export interface ViewportChangedMessage {
  kind: "viewport_changed";
  viewport: Viewport;
}
/**
 * Time controller to host: the analyst let go of the time window, or chose Keep; save it in the plot (time_range).
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "WindowChangedMessage".
 */
export interface WindowChangedMessage {
  kind: "window_changed";
  /**
   * The plot's period, so times can be entered as the analyst reads them (show_form) and the time window set within it (show_time); the time window to save (window_changed); or the period whose source the analyst chose (source_chosen).
   */
  time_range: TimeRange;
}
/**
 * What every webview message has: its kind. Each kind's class below is one of these; the generator makes WebviewMessage, their union told apart by kind, in JSON Schema, Pydantic and TypeScript.
 *
 * This interface was referenced by `DebriefSchemaDefinitions`'s JSON-Schema
 * via the `definition` "WebviewMessageBase".
 */
export interface WebviewMessageBase {
  kind: WebviewMessageKindEnum;
}
