from openpyxl.descriptors.serialisable import Serialisable
from openpyxl.descriptors import String, Float, Integer, Bool, NoneSet, Set
from openpyxl.descriptors.excel import Guid

class WorkbookProperties(Serialisable):
    tagname = 'workbookPr'
    date1904 = None(allow_none = True)
    dateCompatibility = None(allow_none = True)
    showObjects = None(values = [
        'all',
        'placeholders'])
    showBorderUnselectedTables = None(allow_none = True)
    filterPrivacy = None(allow_none = True)
    promptedSolutions = None(allow_none = True)
    showInkAnnotation = None(allow_none = True)
    backupFile = None(allow_none = True)
    saveExternalLinkValues = None(allow_none = True)
    updateLinks = None(values = [
        'userSet',
        'never',
        'always'])
    codeName = None(allow_none = True)
    hidePivotFieldList = None(allow_none = True)
    showPivotChartFilter = None(allow_none = True)
    allowRefreshQuery = None(allow_none = True)
    publishItems = None(allow_none = True)
    checkCompatibility = None(allow_none = True)
    autoCompressPictures = None(allow_none = True)
    refreshAllConnections = None(allow_none = True)
    defaultThemeVersion = None(allow_none = True)
    
    def __init__(self, date1904 = None, dateCompatibility = None, showObjects = None, showBorderUnselectedTables = None, filterPrivacy = None, promptedSolutions = None, showInkAnnotation = None, backupFile = None, saveExternalLinkValues = None, updateLinks = None, codeName = None, hidePivotFieldList = None, showPivotChartFilter = None, allowRefreshQuery = None, publishItems = None, checkCompatibility = None, autoCompressPictures = None, refreshAllConnections = None, defaultThemeVersion = None):
        self.date1904 = date1904
        self.dateCompatibility = dateCompatibility
        self.showObjects = showObjects
        self.showBorderUnselectedTables = showBorderUnselectedTables
        self.filterPrivacy = filterPrivacy
        self.promptedSolutions = promptedSolutions
        self.showInkAnnotation = showInkAnnotation
        self.backupFile = backupFile
        self.saveExternalLinkValues = saveExternalLinkValues
        self.updateLinks = updateLinks
        self.codeName = codeName
        self.hidePivotFieldList = hidePivotFieldList
        self.showPivotChartFilter = showPivotChartFilter
        self.allowRefreshQuery = allowRefreshQuery
        self.publishItems = publishItems
        self.checkCompatibility = checkCompatibility
        self.autoCompressPictures = autoCompressPictures
        self.refreshAllConnections = refreshAllConnections
        self.defaultThemeVersion = defaultThemeVersion



class CalcProperties(Serialisable):
    tagname = 'calcPr'
    calcId = Integer()
    calcMode = None(values = [
        'manual',
        'auto',
        'autoNoTable'])
    fullCalcOnLoad = None(allow_none = True)
    refMode = None(values = [
        'A1',
        'R1C1'])
    iterate = None(allow_none = True)
    iterateCount = None(allow_none = True)
    iterateDelta = None(allow_none = True)
    fullPrecision = None(allow_none = True)
    calcCompleted = None(allow_none = True)
    calcOnSave = None(allow_none = True)
    concurrentCalc = None(allow_none = True)
    concurrentManualCount = None(allow_none = True)
    forceFullCalc = None(allow_none = True)
    
    def __init__(self, calcId = 124519, calcMode = None, fullCalcOnLoad = True, refMode = None, iterate = None, iterateCount = None, iterateDelta = None, fullPrecision = None, calcCompleted = None, calcOnSave = None, concurrentCalc = None, concurrentManualCount = None, forceFullCalc = None):
        self.calcId = calcId
        self.calcMode = calcMode
        self.fullCalcOnLoad = fullCalcOnLoad
        self.refMode = refMode
        self.iterate = iterate
        self.iterateCount = iterateCount
        self.iterateDelta = iterateDelta
        self.fullPrecision = fullPrecision
        self.calcCompleted = calcCompleted
        self.calcOnSave = calcOnSave
        self.concurrentCalc = concurrentCalc
        self.concurrentManualCount = concurrentManualCount
        self.forceFullCalc = forceFullCalc



class FileVersion(Serialisable):
    tagname = 'fileVersion'
    appName = None(allow_none = True)
    lastEdited = None(allow_none = True)
    lowestEdited = None(allow_none = True)
    rupBuild = None(allow_none = True)
    codeName = None(allow_none = True)
    
    def __init__(self, appName = None, lastEdited = None, lowestEdited = None, rupBuild = None, codeName = None):
        self.appName = appName
        self.lastEdited = lastEdited
        self.lowestEdited = lowestEdited
        self.rupBuild = rupBuild
        self.codeName = codeName
