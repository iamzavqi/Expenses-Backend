const reportService = require("../service/report.service");

class InvestController {
    async thisMonth(req, res, next) {
        try {
            const thisMonth = await reportService.thisMonth(req, res);
            res.status(200).json(thisMonth);
        } catch (error) {
            next(error);
        }
    }
    async investBalans(req, res, next) {
        try {
            const investBalans = await reportService.investBalans(req, res);
            res.status(200).json(investBalans);
        } catch (error) {
            next(error);
        }
    }
    async percent(req, res, next) {
        try {
            const percent = await reportService.percent(req, res);
            res.status(200).json(percent);
        } catch (error) {
            next(error);
        }
    }
    async monthly(req, res, next) {
        try {
            const monthly = await reportService.monthly(req, res);
            res.status(200).json(monthly);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new InvestController();